"use client";

// Port of views/login.html + the LoginForm controller (account.js): submit →
// POST user/login; success → welcome toast + navigate ?go or /profile/;
// failure → API message rendered in the .status area.

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { login } from "@/lib/actions/auth";
import { htmlEscape } from "@/lib/text";
import { toast } from "@/lib/toast/toast";
import { useAccount } from "@/components/shell/AccountProvider";
import { FacebookButton, FormStatus, Validation } from "./FormBits";
import Link from "next/link";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const account = useAccount();

  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [focused, setFocused] = useState<"login" | "password" | null>(null);
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const invalid = loginValue.length === 0 || password.length === 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid || submitting) return;
    setSubmitting(true);
    void login(loginValue, password).then((result) => {
      setSubmitting(false);
      if (!result.ok) {
        setStatus(result.message);
        return;
      }
      toast.message(
        `Welcome, <b>${htmlEscape(result.data?.name)}</b>!<br>You're successfully logged in!`,
      );
      account.refreshSelf();
      router.push(searchParams.get("go") ?? "/profile/");
      router.refresh();
    });
  };

  return (
    <div className="fixed-width">
      <div id="page-contents">
        <div className="form-wrap">
          <form name="login" onSubmit={submit} noValidate>
            <h1>
              <i className="icon-https"></i>{" "}
              LOGIN
            </h1>
            <FormStatus html={status} />
            <table className="form-table">
              <tbody>
                <tr>
                  <td>
                    <label htmlFor="login">
                      Login:
                    </label>
                  </td>
                  <td>
                    <input
                      type="text"
                      id="login"
                      name="login"
                      value={loginValue}
                      onChange={(e) => setLoginValue(e.target.value)}
                      onFocus={() => setFocused("login")}
                      onBlur={() => setFocused(null)}
                      autoComplete="on"
                    />
                    <Validation show={loginValue.length === 0 && focused === "login"}>
                      Login must be filled
                    </Validation>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="password">{"Password"}:</label>
                  </td>
                  <td>
                    <input
                      type="password"
                      name="password"
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocused("password")}
                      onBlur={() => setFocused(null)}
                    />
                    <Validation show={password.length === 0 && focused === "password"}>
                      Password must be filled
                    </Validation>
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="social-login">
              <FacebookButton />
              <span style={{ paddingRight: 4 }}>
                or use social network to login:
              </span>
            </div>
            <div className="hint bottom">
              Don't have an account yet?{" "}
              <Link href="/signup">
                Create it!
              </Link>
              <br />
              Forgot your password?{" "}
              <Link href="/recover">
                Recover it!
              </Link>
            </div>
            <input className="right" disabled={invalid} type="submit" value={"Enter"} />
          </form>
        </div>
      </div>
    </div>
  );
}
