"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  updateEmailAction,
  updatePasswordAction,
  type AccountActionState,
} from "@/app/admin/(dashboard)/account/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "./PasswordInput";

function ActionFeedback({ state }: { state: AccountActionState }) {
  if (!state) return null;
  return (
    <p
      className={`text-sm ${state.ok ? "text-green-600" : "text-red-500"}`}
    >
      {state.ok ? state.message : state.error}
    </p>
  );
}

function EmailForm({ currentEmail }: { currentEmail: string }) {
  const [state, formAction, pending] = useActionState(updateEmailAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ubah Email</CardTitle>
        <CardDescription>
          Email saat ini: {currentEmail}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={formAction}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="newEmail">Email Baru</FieldLabel>
              <Input
                id="newEmail"
                name="newEmail"
                type="email"
                placeholder="email@baru.com"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="emailCurrentPassword">
                Password Saat Ini
              </FieldLabel>
              <PasswordInput
                id="emailCurrentPassword"
                name="currentPassword"
                required
              />
              <FieldDescription>
                Konfirmasi password untuk memverifikasi identitas Anda.
              </FieldDescription>
            </Field>
            <ActionFeedback state={state} />
            <Field>
              <Button type="submit" disabled={pending}>
                {pending ? "Menyimpan..." : "Simpan Email"}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

function generateStrongPassword(length = 16): string {
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const digits = "23456789";
  const symbols = "!@#$%^&*()-_=+";
  const all = lower + upper + digits + symbols;

  const random = (chars: string) =>
    chars[crypto.getRandomValues(new Uint32Array(1))[0] % chars.length];

  const chars = [
    random(lower),
    random(upper),
    random(digits),
    random(symbols),
  ];
  while (chars.length < length) chars.push(random(all));

  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function PasswordForm() {
  const [state, formAction, pending] = useActionState(updatePasswordAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const newPasswordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  const handleGenerate = () => {
    const password = generateStrongPassword();
    if (newPasswordRef.current) newPasswordRef.current.value = password;
    if (confirmPasswordRef.current) confirmPasswordRef.current.value = password;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ubah Password</CardTitle>
        <CardDescription>
          Gunakan password yang kuat dan jangan gunakan kembali password lama.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={formAction}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="currentPassword">Password Saat Ini</FieldLabel>
              <PasswordInput
                id="currentPassword"
                name="currentPassword"
                required
              />
            </Field>
            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="newPassword">Password Baru</FieldLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGenerate}
                >
                  Generate
                </Button>
              </div>
              <PasswordInput
                ref={newPasswordRef}
                id="newPassword"
                name="newPassword"
                minLength={8}
                required
              />
              <FieldDescription>Minimal 8 karakter.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="confirmPassword">
                Konfirmasi Password Baru
              </FieldLabel>
              <PasswordInput
                ref={confirmPasswordRef}
                id="confirmPassword"
                name="confirmPassword"
                minLength={8}
                required
              />
            </Field>
            <ActionFeedback state={state} />
            <Field>
              <Button type="submit" disabled={pending}>
                {pending ? "Menyimpan..." : "Simpan Password"}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

export function AccountSecurityForm({
  currentEmail,
}: {
  currentEmail: string;
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-semibold">Account / Security</h1>
        <p className="text-sm text-muted-foreground">
          Kelola email dan password akun admin Anda.
        </p>
      </div>
      <EmailForm currentEmail={currentEmail} />
      <PasswordForm />
    </div>
  );
}
