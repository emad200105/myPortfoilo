// Which portfolio do visitors see?
//   false = Cinematic (dark, made of lights)
//   true  = Desktop (blue, with windows you can drag)
window.DESKTOP_MODE = false;

// Which CV do visitors get? Use one of the names in the list below.
window.CV = 'research';

// To add a CV, put the PDF in its own folder inside cv/ and add a line here.
// Keep the file name Md_Abu_Hasnat_CV.pdf, because that is what people see when they save it.
window.CV_FILES = {
  research: 'Md_Abu_Hasnat_CV.pdf',
  software: 'cv/software/Md_Abu_Hasnat_CV.pdf',
  business: 'cv/business/Md_Abu_Hasnat_CV.pdf', // for multinational companies
};
