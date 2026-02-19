import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AnalysisSummary {
    suspicious_accounts_flagged: bigint;
    fraud_rings_detected: bigint;
    total_accounts_analyzed: bigint;
    processing_time_seconds: number;
}
export interface SuspiciousAccount {
    account_id: string;
    ring_id?: string;
    detected_patterns: Array<string>;
    suspicion_score: bigint;
}
export interface FraudRing {
    ring_id: string;
    pattern_type: string;
    member_accounts: Array<string>;
    risk_score: bigint;
}
export interface AnalysisResult {
    fraud_rings: Array<FraudRing>;
    suspicious_accounts: Array<SuspiciousAccount>;
    summary: AnalysisSummary;
}
export interface backendInterface {
    analyzeTransactions(csvData: string): Promise<AnalysisResult>;
}
