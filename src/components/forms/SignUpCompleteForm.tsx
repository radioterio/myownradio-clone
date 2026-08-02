"use client";

// Port of views/forms/signUpComplete.html: login (3-32 chars, [a-z0-9_-],
// unique via api/check/login), optional name (≤32), country select (from
// getCollection), password + confirmation. Submit → POST signUpComplete.

import { useRouter } from "next/navigation";
import { useState } from "react";
import { signUpComplete } from "@/lib/actions/auth";
import { checkField } from "@/lib/actions/checks";
import { FormStatus, Validation } from "./FormBits";

const LOGIN_CHARS = /^[0-9a-z_-]+$/;

type CountryRow = Record<string, unknown>;

export function SignUpCompleteForm({
  code,
  countries,
}: {
  code: string;
  countries: CountryRow[];
}) {
  const router = useRouter();
  const [loginValue, setLoginValue] = useState("");
  const [name, setName] = useState("");
  const [countryId, setCountryId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [unique, setUnique] = useState(true);
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loginLengthOk = loginValue.length >= 3 && loginValue.length <= 32;
  const loginCharsOk = LOGIN_CHARS.test(loginValue);
  const loginOk = loginLengthOk && loginCharsOk && unique;
  const nameOk = name.length <= 32;
  const passwordOk = password.length >= 6 && password.length <= 32;
  const matchOk = confirmation === password && confirmation.length > 0;
  const invalid = !loginOk || !nameOk || !passwordOk || !matchOk;

  const onLoginChange = (value: string) => {
    setLoginValue(value);
    setDirty((d) => ({ ...d, login: true }));
    if (value.length >= 3 && LOGIN_CHARS.test(value)) {
      void checkField("login", value).then(setUnique);
    } else {
      setUnique(true);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid || submitting) return;
    setSubmitting(true);
    void signUpComplete({
      code,
      login: loginValue,
      password,
      name: name || undefined,
      country_id: countryId || undefined,
    }).then((result) => {
      setSubmitting(false);
      if (!result.ok) {
        setStatus(result.message);
        return;
      }
      router.push("/static/registrationCompleted");
    });
  };

  return (
    <div className="fixed-width">
      <div id="page-contents">
        <div className="form-wrap">
          <form name="signup_form" onSubmit={submit} noValidate>
            <h1>
              <i className="icon-https"></i>{" "}
              SIGN UP
            </h1>
            <div className="hint top">
              To complete registration please fill the following fields:
            </div>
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
                      onChange={(e) => onLoginChange(e.target.value)}
                      onFocus={() => setFocused("login")}
                      onBlur={() => setFocused(null)}
                      autoComplete="off"
                    />
                    <Validation show={focused === "login" && !!dirty.login}>
                      {loginValue.length === 0 ? (
                        <div>
                          Login must be filled
                        </div>
                      ) : null}
                      {loginValue.length > 0 && !loginLengthOk ? (
                        <div>
                          Login length must be in range of 3 to 32 chars
                        </div>
                      ) : null}
                      {loginValue.length > 0 && !loginCharsOk ? (
                        <div>
                          Login must contain only [a-z, 0-9 or "_"] chars
                        </div>
                      ) : null}
                      {loginOk === false && loginLengthOk && loginCharsOk && !unique ? (
                        <div>
                          This login is unavailable
                        </div>
                      ) : null}
                    </Validation>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="name">
                      Your name:
                    </label>
                  </td>
                  <td>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setDirty((d) => ({ ...d, name: true }));
                      }}
                      onFocus={() => setFocused("name")}
                      onBlur={() => setFocused(null)}
                    />
                    <Validation show={focused === "name" && !!dirty.name && !nameOk}>
                      User name can not be longer than 32 chars
                    </Validation>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="country_id">
                      Country:
                    </label>
                  </td>
                  <td>
                    <select
                      name="country_id"
                      id="country_id"
                      value={countryId}
                      onChange={(e) => setCountryId(e.target.value)}
                    >
                      <option value=""></option>
                      {countries.map((c) => (
                        <option key={String(c.country_id)} value={String(c.country_id)}>
                          {String(c.country_name ?? "")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="password1">
                      Password:
                    </label>
                  </td>
                  <td>
                    <input
                      type="password"
                      name="password1"
                      id="password1"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setDirty((d) => ({ ...d, p1: true }));
                      }}
                      onFocus={() => setFocused("p1")}
                      onBlur={() => setFocused(null)}
                    />
                    <Validation show={focused === "p1" && !!dirty.p1}>
                      {password.length === 0 ? (
                        <div>
                          Password must be filled
                        </div>
                      ) : !passwordOk ? (
                        <div>
                          Password length must be between 6 and 32 chars
                        </div>
                      ) : null}
                    </Validation>
                  </td>
                </tr>
                <tr>
                  <td>
                    <label htmlFor="password2">
                      Password again:
                    </label>
                  </td>
                  <td>
                    <input
                      type="password"
                      name="password2"
                      id="password2"
                      value={confirmation}
                      onChange={(e) => {
                        setConfirmation(e.target.value);
                        setDirty((d) => ({ ...d, p2: true }));
                      }}
                      onFocus={() => setFocused("p2")}
                      onBlur={() => setFocused(null)}
                    />
                    <Validation show={focused === "p2" && !!dirty.p2 && !matchOk}>
                      Entered password must match previous
                    </Validation>
                  </td>
                </tr>
              </tbody>
            </table>
            <input
              className="right"
              disabled={invalid}
              type="submit"
              value={"Sign Up"}
            />
          </form>
        </div>
      </div>
    </div>
  );
}
