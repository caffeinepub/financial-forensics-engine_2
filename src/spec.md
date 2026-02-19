# Specification

## Summary
**Goal:** Build a money muling detection engine that analyzes CSV transaction data to identify fraudulent account networks using graph-based pattern detection algorithms.

**Planned changes:**
- Implement CSV file upload with validation for transaction data (transaction_id, sender_id, receiver_id, amount, timestamp)
- Build directed graph data structure from transactions where accounts are nodes and transactions are edges
- Implement Circular Fund Routing detection for cycles of length 3-5
- Implement Smurfing pattern detection with fan-in (10+ senders to 1 receiver) and fan-out (1 sender to 10+ receivers) within 72-hour windows
- Implement Layered Shell Networks detection for chains of 3+ hops with intermediate shell accounts (2-3 transactions)
- Create suspicion scoring system (0-100) based on detected patterns, temporal clustering, and network centrality
- Apply false positive controls to avoid flagging legitimate merchants/payroll accounts
- Generate JSON output with suspicious_accounts (sorted by score), fraud_rings, and summary statistics
- Create interactive graph visualization showing all nodes/edges with distinct styling for suspicious accounts and fraud rings
- Display Fraud Ring Summary Table with Ring ID, Pattern Type, Member Count, Risk Score, and Member Account IDs
- Add JSON file download button for analysis results
- Optimize algorithms to process 10,000 transactions within 30 seconds
- Design professional forensics-themed UI with dark blue/gray color scheme

**User-visible outcome:** Users can upload a CSV file of transaction data, view an interactive graph visualization highlighting detected money muling rings and suspicious accounts, review a fraud ring summary table, and download detailed analysis results as JSON within 30 seconds.
