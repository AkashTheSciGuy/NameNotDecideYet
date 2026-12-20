def analyze_job_description(description: str):

    text = description.lower()

    risk_score = 0
    reasons = []
    evidence = []

    # 1. Payment-related scam detection
    fee_patterns = {
        "registration fee": 30,
        "pay registration": 30,
        "training fee": 25,
        "certificate fee": 20,
        "pay for certificate": 25,
        "security deposit": 30,
        "refundable deposit": 25,
    }

    for phrase, score in fee_patterns.items():

        if phrase in text:
            risk_score += score

            reasons.append(
                f"Potential fee-related warning: {phrase}"
            )

            evidence.append(
                f"Matched phrase in job description: '{phrase}'"
            )

    # 2. Fake task-based internship detection
    task_patterns = {
        "pay to unlock tasks": 30,
        "pay to access tasks": 30,
        "purchase internship tasks": 30,
        "buy internship tasks": 30,
        "complete unpaid client projects": 25,
        "unpaid commercial projects": 25,
        "purchase our training course": 25,
        "buy our training course": 25,
        "guaranteed internship after payment": 30,
        "pay for internship assignments": 30,
    }

    for phrase, score in task_patterns.items():

        if phrase in text:
            risk_score += score

            reasons.append(
                f"Potential task-based internship scam: {phrase}"
            )

            evidence.append(
                f"Matched suspicious task-related phrase: '{phrase}'"
            )

    # 3. Certificate-only scheme detection
    certificate_patterns = {
        "certificate without work": 25,
        "certificate without training": 25,
        "pay and get certificate": 25,
        "guaranteed certificate after payment": 30,
    }

    for phrase, score in certificate_patterns.items():

        if phrase in text:
            risk_score += score

            reasons.append(
                f"Potential certificate scheme: {phrase}"
            )

            evidence.append(
                f"Matched certificate-related phrase: '{phrase}'"
            )

    # 4. Limit the maximum risk score
    risk_score = min(risk_score, 100)

    # 5. Generate verdict
    if risk_score >= 60:
        verdict = "suspicious"
    else:
        verdict = "inconclusive"

    # 6. Generate recommendation
    if risk_score >= 60:
        recommendation = (
            "High-risk indicators detected. Verify the employer "
            "and all payment requirements through independent "
            "official sources before proceeding."
        )

    elif risk_score > 0:
        recommendation = (
            "Some suspicious indicators were detected. "
            "Investigate the employer and verify the internship "
            "requirements before proceeding."
        )

    else:
        recommendation = (
            "No known scam patterns were detected. "
            "This does not guarantee that the opportunity is genuine. "
            "Verify the employer independently."
        )

    return {
        "verdict": verdict,
        "risk_score": risk_score,
        "reasons": reasons,
        "evidence": evidence,
        "recommendation": recommendation
    }