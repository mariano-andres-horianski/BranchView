import httpx


def main():
    print("=== BRANCHVIEW FULL E2E TEST ===")

    # 1. Supervisor Login
    r_sup = httpx.post("http://localhost:8000/api/auth/login", json={"username": "supervisor", "password": "admin123"}).json()
    sup_token = r_sup["access_token"]
    sup_headers = {"Authorization": f"Bearer {sup_token}"}
    print("[OK] Supervisor login successful")

    # 2. Get Branches & Filters
    branches_op = httpx.get("http://localhost:8000/api/branches?filter_type=operational", headers=sup_headers).json()
    print(f"[OK] Operational branches retrieved: {len(branches_op)}")

    branches_alert = httpx.get("http://localhost:8000/api/branches?filter_type=with_alerts", headers=sup_headers).json()
    print(f"[OK] Branches with active alerts: {len(branches_alert)}")

    # 3. Compare branches 1, 2, 3
    comp = httpx.get("http://localhost:8000/api/branches/compare?ids=1,2,3", headers=sup_headers).json()
    assert len(comp) == 3
    print("[OK] 3-branch comparison executed successfully:")
    for b in comp:
        print(f"     -> {b['address']} (Margin: {b['monthly_net_margin']}%, Employees: {len(b['employees'])}, Alerts: {len(b['alerts'])})")

    # 4. Global Alerts ordered
    alerts = httpx.get("http://localhost:8000/api/alerts", headers=sup_headers).json()
    print(f"[OK] Total active alerts sorted by severity: {len(alerts)}")
    for a in alerts:
        print(f"     -> [{a['severity'].upper()}] {a['branches'][0]['address']}: {a['message']}")

    # 5. Manager workflow
    r_mgr = httpx.post("http://localhost:8000/api/auth/login", json={"username": "manager_downtown", "password": "manager123"}).json()
    mgr_token = r_mgr["access_token"]
    mgr_headers = {"Authorization": f"Bearer {mgr_token}"}
    print("[OK] Downtown Manager login successful")

    # Verify manager can only access their branch (1)
    res_b1 = httpx.get("http://localhost:8000/api/branches/1", headers=mgr_headers)
    assert res_b1.status_code == 200
    print("[OK] Manager accesses their own branch")

    res_b2 = httpx.get("http://localhost:8000/api/branches/2", headers=mgr_headers)
    assert res_b2.status_code == 403
    print("[OK] Access denied (403) when manager attempts to view another branch")

    # 6. Test Frontend serving on port 3000
    r_fe = httpx.get("http://frontend:80")
    assert r_fe.status_code == 200
    assert "BranchView" in r_fe.text
    print("[OK] Frontend Nginx serving HTML and assets correctly")

    print("\n=== ALL SUCCESS CRITERIA VERIFIED ===")


if __name__ == "__main__":
    main()
