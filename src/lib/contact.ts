/** Agency contact details. Instagram is a placeholder until a handle is supplied. */
export const contact = {
  phoneDisplay: "055 444 8845",
  whatsapp: "971554448845",
  email: "hm.weeebsites@gmail.com",
  instagram: "", // TODO: add Instagram URL
};
export const whatsappLink = (text?: string, number = contact.whatsapp) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
