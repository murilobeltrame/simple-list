import json
import urllib.error
import urllib.request
import uuid


PROJECT_ID = "demo-simple-list"
AUTH_URL = "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key"
FIRESTORE_URL = (
    f"http://127.0.0.1:8080/v1/projects/{PROJECT_ID}/databases/(default)/documents"
)


def request_json(url, method="GET", body=None, token=None):
    headers = {"Content-Type": "application/json"}
    if token is not None:
        headers["Authorization"] = f"Bearer {token}"
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            response_body = response.read()
            return response.status, json.loads(response_body) if response_body else None
    except urllib.error.HTTPError as error:
        return error.code, error.read().decode()


def create_test_user():
    email = f"rules-test-{uuid.uuid4().hex}@example.test"
    status, response = request_json(
        AUTH_URL,
        method="POST",
        body={"email": email, "password": "test-password-123", "returnSecureToken": True},
    )
    assert status == 200, f"Could not create an emulator user: {response}"
    return response["localId"], response["idToken"]


def expect_status(label, expected, actual, response):
    assert actual == expected, f"{label}: expected HTTP {expected}, got {actual}: {response}"


def run_owner_query(user_id, token):
    query = {
        "structuredQuery": {
            "from": [{"collectionId": "lists"}],
            "where": {
                "fieldFilter": {
                    "field": {"fieldPath": "ownerId"},
                    "op": "EQUAL",
                    "value": {"stringValue": user_id},
                }
            },
        }
    }
    return request_json(f"{FIRESTORE_URL}:runQuery", method="POST", body=query, token=token)


def main():
    owner_uid, owner_token = create_test_user()
    other_uid, other_token = create_test_user()
    list_url = f"{FIRESTORE_URL}/lists/list-one"
    list_data = {
        "fields": {
            "ownerId": {"stringValue": owner_uid},
            "title": {"stringValue": "Weekly shopping"},
            "done": {"booleanValue": False},
        }
    }

    status, created = request_json(list_url, method="PATCH", body=list_data, token=owner_token)
    expect_status("Owner creates a list", 200, status, created)
    assert set(created["fields"]) == {"ownerId", "title", "done"}, (
        "The document ID must not be stored as a field"
    )

    status, fetched = request_json(list_url, token=owner_token)
    expect_status("Owner reads a list", 200, status, fetched)

    status, listed = run_owner_query(owner_uid, owner_token)
    expect_status("Owner lists their lists", 200, status, listed)
    assert len(listed) == 1, "The owner query should return the created list"

    status, response = request_json(list_url, token=other_token)
    expect_status("Another user cannot read the list", 403, status, response)

    status, response = request_json(
        list_url,
        method="PATCH",
        body=list_data,
        token=other_token,
    )
    expect_status("Another user cannot write the list", 403, status, response)

    status, response = run_owner_query(other_uid, other_token)
    expect_status("Another user cannot query the owner's lists", 403, status, response)

    status, response = request_json(list_url)
    expect_status("Unauthenticated users cannot read the list", 403, status, response)

    invalid_title_url = f"{FIRESTORE_URL}/lists/blank-title"
    blank_title_data = {
        "fields": {
            "ownerId": {"stringValue": owner_uid},
            "title": {"stringValue": "   "},
            "done": {"booleanValue": False},
        }
    }
    status, response = request_json(
        invalid_title_url,
        method="PATCH",
        body=blank_title_data,
        token=owner_token,
    )
    expect_status("Whitespace-only titles are rejected", 403, status, response)

    initially_done_data = {
        "fields": {
            "ownerId": {"stringValue": owner_uid},
            "title": {"stringValue": "Already done"},
            "done": {"booleanValue": True},
        }
    }
    status, response = request_json(
        f"{FIRESTORE_URL}/lists/initially-done",
        method="PATCH",
        body=initially_done_data,
        token=owner_token,
    )
    expect_status("New lists must start incomplete", 403, status, response)

    extra_field_data = {
        "fields": {
            "ownerId": {"stringValue": owner_uid},
            "title": {"stringValue": "Has an ID field"},
            "done": {"booleanValue": False},
            "id": {"stringValue": "not-allowed"},
        }
    }
    status, response = request_json(
        f"{FIRESTORE_URL}/lists/extra-field",
        method="PATCH",
        body=extra_field_data,
        token=owner_token,
    )
    expect_status("Client-supplied ID fields are rejected", 403, status, response)

    updated_done_data = {
        "fields": {
            "ownerId": {"stringValue": owner_uid},
            "title": {"stringValue": "Weekly shopping"},
            "done": {"booleanValue": True},
        }
    }
    status, response = request_json(
        list_url,
        method="PATCH",
        body=updated_done_data,
        token=owner_token,
    )
    expect_status("The Done status cannot be changed in this feature", 403, status, response)

    transferred_list_data = {
        "fields": {
            "ownerId": {"stringValue": other_uid},
            "title": {"stringValue": "Weekly shopping"},
            "done": {"booleanValue": False},
        }
    }
    status, response = request_json(
        list_url,
        method="PATCH",
        body=transferred_list_data,
        token=owner_token,
    )
    expect_status("A list's owner cannot be changed", 403, status, response)

    status, response = request_json(list_url, method="DELETE", token=other_token)
    expect_status("Another user cannot delete the list", 403, status, response)

    status, response = request_json(list_url, method="DELETE", token=owner_token)
    expect_status("The owner can delete their list", 200, status, response)

    print("Firestore ownership and list document rules passed.")


if __name__ == "__main__":
    main()
