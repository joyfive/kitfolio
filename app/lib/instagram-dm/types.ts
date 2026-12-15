export type Rule = {
  id: string;
  title: string;
  initial_text: string;
  success_text: string;
  link_url: string;
  link_title: string;
  test_usernames: string[];
};

export type Settings = {
  check_title: string;
  failure_text: string;
};

export type SessionState =
  | "initial_sending" | "awaiting_check" | "checking" | "retry_sending" | "success_sending"
  | "completed" | "initial_error" | "retry_error" | "success_error"
  | "not_following" | "lookup_error";

export type Session = {
  id: string;
  account_id: string;
  media_id: string;
  sender_id: string;
  rule_id: string;
  history_id?: string;
  button_token: string;
  state: SessionState;
  last_error: string | null;
  created_at: string;
  updated_at: string;
  etag: string;
};

export type NewSession = Pick<Session, "account_id" | "media_id" | "sender_id" | "rule_id">;
export type SessionPatch = Partial<Pick<Session, "state" | "last_error" | "button_token" | "history_id">>;
