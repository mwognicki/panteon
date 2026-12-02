# Kubernetes container command expansion

For `core/v1` containers, Kubernetes expands `$(NAME)` in `command` and `args`
before executing the process. It also reduces `$$` to a single dollar sign,
including inside a string intended for a shell heredoc. Shell quoting does not
prevent this earlier expansion.

An inline PostgreSQL `DO $$ ... $$;` block therefore needs another dollar-quote
delimiter, such as `DO $smoke$ ... $smoke$;`, when embedded in container arguments.
Keep the shell heredoc delimiter quoted as well.

Source: [Kubernetes Container API declaration](https://github.com/kubernetes/api/blob/ebb493a655914321433e124b059010bce11cdfef/core/v1/types.go).
