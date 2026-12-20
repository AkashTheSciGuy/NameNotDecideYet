
from app.services.rule_engine import analyze_job_description


# 1. Registration fee detection
def test_registration_fee_detection():
    result = analyze_job_description(
        "Pay a registration fee to join our internship."
    )

    assert result["risk_score"] == 30
    assert result["verdict"] == "inconclusive"
    assert len(result["reasons"]) > 0


# 2. Certificate fee detection
def test_certificate_fee_detection():
    result = analyze_job_description(
        "Pay a certificate fee after training."
    )

    assert result["risk_score"] == 20


# 3. Multiple fee warnings
def test_multiple_fee_warnings():
    result = analyze_job_description(
        "Pay a registration fee and certificate fee."
    )

    assert result["risk_score"] == 50


# 4. No fee warning
def test_no_fee_warning():
    result = analyze_job_description(
        "We are hiring a Python developer."
    )

    assert result["risk_score"] == 0
    assert result["verdict"] == "inconclusive"


# 5. Task payment detection
def test_task_payment_detection():
    result = analyze_job_description(
        "Pay to unlock tasks before joining our internship."
    )

    assert result["risk_score"] == 30
    assert len(result["reasons"]) > 0
    assert len(result["evidence"]) > 0


# 6. Unpaid client project detection
def test_unpaid_client_project_detection():
    result = analyze_job_description(
        "Complete unpaid client projects during our internship."
    )

    assert result["risk_score"] == 25
    assert len(result["reasons"]) > 0


# 7. Paid training course detection
def test_paid_training_course_detection():
    result = analyze_job_description(
        "Purchase our training course to join the internship."
    )

    assert result["risk_score"] == 25


# 8. Certificate without work detection
def test_certificate_without_work_detection():
    result = analyze_job_description(
        "Receive a certificate without work."
    )

    assert result["risk_score"] == 25


# 9. Genuine assignment should not be flagged
def test_genuine_assignment_not_flagged():
    result = analyze_job_description(
        "Applicants must complete a small Python coding assignment."
    )

    assert result["risk_score"] == 0
    assert result["verdict"] == "inconclusive"
