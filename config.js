// Which portfolio do visitors see? Use one of these names:
//   cinematic  dark, made of lights
//   desktop    blue, with windows you can drag
//   street     pixel-art game on a rainy Dhaka street
//   room       3D room you can turn around
window.LOOK = 'cinematic';

// Which CV do visitors get? Use one of the names in the list below.
window.CV = 'research';

// To add a CV, put the PDF in its own folder inside cv/ and add a line here.
// Keep the file name Md_Abu_Hasnat_CV.pdf, because that is what people see when they save it.
window.CV_FILES = {
  research: 'Md_Abu_Hasnat_CV.pdf',
  software: 'cv/software/Md_Abu_Hasnat_CV.pdf',
  business: 'cv/business/Md_Abu_Hasnat_CV.pdf', // for multinational companies
};
