import type {
  TMeQuery,
  TUpdateUserEmailInput,
  TUpdateUserInput,
} from "@panteon/web/generated/graphql";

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
