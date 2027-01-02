import { EMAIL, INSTAGRAM, NAME, PHONE, socials } from "../content";
import { SITE } from "../seo";

// The contact file behind "Save my contact". Lines end in CRLF and long ones are folded, as phones expect.
export const vcard = (photo) => {
  const [first, last] = NAME.split(" ");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${last};${first};;;`,
    `FN:${NAME}`,
    "ORG:Ceylon Xzora",
    "TITLE:Entrepreneur\\, UI & UX Designer\\, Developer",
    `TEL;TYPE=CELL:${PHONE.replaceAll(" ", "")}`,
    `EMAIL;TYPE=INTERNET:${EMAIL}`,
    `URL:${SITE}`,
    ...[...socials, { name: "Instagram", href: INSTAGRAM }].map((s) => `X-SOCIALPROFILE;TYPE=${s.name.toLowerCase()}:${s.href}`),
    "NOTE:Maker of SiNotch\\, Mobile POS and Strafe Master.",
    `PHOTO;ENCODING=b;TYPE=JPEG:${photo}`,
    "END:VCARD",
  ];
  return lines.map((l) => l.replace(/^(.{75})|(.{74})/g, "$1$2\r\n ").replace(/\r\n $/, "")).join("\r\n") + "\r\n";
};
