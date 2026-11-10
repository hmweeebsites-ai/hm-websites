/** Agency contact details. Instagram is a placeholder until a handle is supplied. */
export const contact = {
  phoneDisplay: "055 444 8845",
  whatsapp: "971554448845",
  email: "hm.weeebsites@gmail.com",
  instagram: "", // TODO: add Instagram URL
};
export const whatsappLink = (text?: string) =>
  `https://wa.me/${contact.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
