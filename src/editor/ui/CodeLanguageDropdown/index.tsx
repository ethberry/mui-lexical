import React from "react";
import { CODE_LANGUAGE_FRIENDLY_NAME_MAP, CODE_LANGUAGE_MAP, getLanguageFriendlyName } from "@lexical/code-prism";

import { DropDown, DropDownItem } from "../DropDown.js";
import { dropDownActiveClass } from "../../utils/dropDownActiveClass.js";

export type TCodeLanguage = keyof typeof CODE_LANGUAGE_FRIENDLY_NAME_MAP;

interface ICodeLanguageDropdownProps {
  // the language of the code block as stored (an alias such as "javascript" too)
  language: string;
  languages: TCodeLanguage[];
  onSelect: (language: TCodeLanguage) => void;
  disabled?: boolean;
}

export const CodeLanguageDropdown = (props: ICodeLanguageDropdownProps) => {
  const { language, languages, onSelect, disabled } = props;
  const current = CODE_LANGUAGE_MAP[language] ?? language;

  return (
    <DropDown
      disabled={disabled}
      buttonClassName="toolbar-item code-language"
      buttonLabel={getLanguageFriendlyName(current)}
      buttonAriaLabel="Select language"
    >
      {languages.map(value => (
        <DropDownItem
          className={`item ${dropDownActiveClass(value === current)}`}
          onClick={() => onSelect(value)}
          key={value}
        >
          <span className="text">{CODE_LANGUAGE_FRIENDLY_NAME_MAP[value]}</span>
        </DropDownItem>
      ))}
    </DropDown>
  );
};
