import type {
  TMeQuery,
  TUpdateUserEmailInput,
  TUpdateUserInput,
  TUpdateUserPasswordInput,
} from "@panteon/web/generated/graphql";
import type { ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

export interface IAccountHeadingProps {
  profile: TMeQuery["me"];
  onSignOut: () => void;
  isSigningOut: boolean;
}

export interface IProfileFormValues {
  firstname: string;
  lastname: string;
}

export interface IAccountSaveButtonProps {
  label: string;
  isDisabled: boolean;
  isPending: boolean;
}

export interface IProfileFormProps {
  profile: TMeQuery["me"];
  onSubmit: (input: TUpdateUserInput) => Promise<void>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export interface IEmailFormProps {
  email: string;
  onSubmit: (input: TUpdateUserEmailInput) => Promise<void>;
  onSignOut: () => void;
  isPending: boolean;
  isDisabled: boolean;
  isSaved: boolean;
  isSigningOut: boolean;
  error?: string;
  signOutError?: string;
}

export interface IEmailChangeDialogProps {
  email?: string;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export interface IPasswordFormProps {
  onSubmit: (input: TUpdateUserPasswordInput) => Promise<void>;
  isPending: boolean;
  isDisabled: boolean;
  error?: string;
}

export interface IPasswordFieldProps {
  label: string;
  value: string;
  registration: UseFormRegisterReturn<keyof TUpdateUserPasswordInput>;
  autoComplete: "current-password" | "new-password";
  isDisabled: boolean;
  minLength?: number;
  error?: string;
  children?: ReactNode;
}
