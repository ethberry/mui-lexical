import type { JSX } from "react";
import { ReactNode } from "react";
import { css, Button as MUIButton } from "@mui/material";

import { joinClasses } from "../utils/index.js";

export const Button = ({
  "data-testid": dataTestId,
  children,
  className,
  onClick,
  disabled,
  small,
  title,
}: {
  "data-testid"?: string;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  onClick: () => void;
  small?: boolean;
  title?: string;
}): JSX.Element => {
  return (
    <MUIButton
      disabled={disabled}
      className={joinClasses("Button__root", disabled && "Button__disabled", small && "Button__small", className)}
      onClick={onClick}
      title={title}
      aria-label={title}
      data-testid={dataTestId}
    >
      {children}
    </MUIButton>
  );
};

export const buttonStyles = css`
  .Button__root {
    padding: 10px 15px;
    border: 0;
    background-color: #eee;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
  }

  .Button__root:hover {
    background-color: #ddd;
  }

  .Button__small {
    padding: 5px 10px;
    font-size: 13px;
  }

  .Button__disabled {
    cursor: not-allowed;
  }

  .Button__disabled:hover {
    background-color: #eee;
  }
`;
