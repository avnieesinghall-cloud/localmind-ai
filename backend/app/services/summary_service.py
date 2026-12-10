
from app.services.ollama_service import generate_answer


# =====================================================
# SUMMARY CONFIGURATION
# =====================================================

BATCH_SIZE = 4

SUMMARY_INSTRUCTIONS = {
    "short": """
Write a concise summary of the entire document.

- Keep it around 150-200 words.
- Explain the central topic.
- Include the most important points.
- Use clear and simple language.
""",

    "detailed": """
Write a detailed, well-structured summary.

- Cover all major topics and concepts.
- Include important arguments, facts and findings.
- Preserve technical terminology.
- Use headings and bullet points.
- Maintain the original meaning.
""",

    "chapter_wise": """
Create a chapter-wise or section-wise summary.

- Identify actual chapter titles or headings when available.
- Explain the main ideas of each chapter or section.
- Include important concepts and findings.
- Use clear headings.
- If chapters are unavailable, organize by major topics.
- Never invent chapter titles.
""",

    "key_takeaways": """
Extract the most important takeaways.

- Present them as numbered bullet points.
- Focus on important facts, concepts and findings.
- Include useful lessons and insights.
- Avoid repetition.
""",

    "conclusion": """
Explain the overall conclusion of the document.

- Describe its central message.
- Include the main findings.
- Mention implications and recommendations if present.
- Explain the overall significance.
- Do not introduce unsupported conclusions.
"""
}


# =====================================================
# PREPARE DOCUMENT BATCHES
# =====================================================

def prepare_batches(chunks: list[dict]) -> list[str]:
    """
    Divide document chunks into manageable batches.
    """

    batches = []

    for start in range(0, len(chunks), BATCH_SIZE):
        batch = chunks[start:start + BATCH_SIZE]

        batch_text = "\n\n".join(
            chunk.get("text", "")
            for chunk in batch
            if chunk.get("text")
        )

        if batch_text.strip():
            batches.append(batch_text)

    return batches


# =====================================================
# SUMMARIZE ONE BATCH
# =====================================================

def summarize_batch(
    batch_text: str,
    batch_number: int
) -> str:
    """
    Generate an intermediate summary for one batch.
    """

    prompt = f"""
You are LocalMind AI, an accurate document analysis assistant.

Summarize the following section of a larger document.

INSTRUCTIONS:
- Identify the main ideas.
- Preserve important facts and terminology.
- Include relevant findings and explanations.
- Avoid unnecessary repetition.
- Do not invent information.
- Keep the summary informative and concise.

DOCUMENT SECTION {batch_number}:

{batch_text}

INTERMEDIATE SUMMARY:
"""

    return generate_answer(prompt)


# =====================================================
# GENERATE FINAL SUMMARY
# =====================================================

def generate_final_summary(
    partial_summaries: list[str],
    summary_type: str
) -> str:
    """
    Combine intermediate summaries into one final summary.
    """

    combined_context = "\n\n".join(
        f"SECTION {index + 1}:\n{summary}"
        for index, summary in enumerate(partial_summaries)
    )

    instruction = SUMMARY_INSTRUCTIONS[summary_type]

    prompt = f"""
You are LocalMind AI, a professional document summarization assistant.

Create a final summary of the uploaded document using
the intermediate summaries provided below.

SUMMARY TYPE:
{summary_type}

REQUIREMENTS:
{instruction}

IMPORTANT RULES:
1. Use only information in the supplied summaries.
2. Do not invent facts, statistics or conclusions.
3. Avoid unnecessary repetition.
4. Preserve important technical terminology.
5. Maintain the original meaning.
6. Use readable formatting.
7. Do not guess when information is unavailable.

DOCUMENT INTERMEDIATE SUMMARIES:

{combined_context}

FINAL SUMMARY:
"""

    return generate_answer(prompt)


# =====================================================
# MAIN DOCUMENT SUMMARIZATION FUNCTION
# =====================================================

def summarize_document(
    chunks: list[dict],
    summary_type: str = "short"
) -> str:
    """
    Summarize an entire indexed document.

    Supported summary types:
    - short
    - detailed
    - chapter_wise
    - key_takeaways
    - conclusion

    Processing:
    1. Divide chunks into batches.
    2. Summarize each batch.
    3. Combine intermediate summaries.
    4. Generate the final summary.
    """

    # Validate summary type.
    if summary_type not in SUMMARY_INSTRUCTIONS:
        raise ValueError(
            f"Unsupported summary type: {summary_type}"
        )

    # Validate document content.
    if not chunks:
        raise ValueError(
            "No document content was provided."
        )

    # Prepare batches.
    batches = prepare_batches(chunks)

    if not batches:
        raise ValueError(
            "The document does not contain readable text."
        )

    # Generate intermediate summaries.
    partial_summaries = []

    for index, batch_text in enumerate(batches, start=1):

        partial_summary = summarize_batch(
            batch_text=batch_text,
            batch_number=index
        )

        if not partial_summary or not partial_summary.strip():
            raise RuntimeError(
                f"AI failed to summarize section {index}."
            )

        partial_summaries.append(partial_summary.strip())

    # Generate the final summary.
    final_summary = generate_final_summary(
        partial_summaries=partial_summaries,
        summary_type=summary_type
    )

    if not final_summary or not final_summary.strip():
        raise RuntimeError(
            "AI failed to generate the final summary."
        )

    return final_summary.strip()
