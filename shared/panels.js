// Content of the street and room looks, shown in a dialog. The widgets come from common.js.
window.PANELS = {
  about: [
    'About me',
    `<p class="big">I teach AI to read bent pages and to answer in Bangla.</p><p>I graduated in computer science from United International University, Dhaka, in June 2026 with a 3.92 CGPA. I’ll receive Summa Cum Laude at convocation.</p><p>I was also an undergraduate teaching assistant, helping more than 35 students debug their code one to one.</p><p><b>Skills:</b> Python, PyTorch, OpenCV, YOLOv8, RAG, ablation studies, statistical testing, FastAPI, React, SQL, Docker</p><p><a data-cv href="Md_Abu_Hasnat_CV.pdf">Open my CV</a></p>`,
  ],
  research: [
    'Research',
    `<p class="big">Flattening bent pages without bending the text</p><p>My layout-consistency loss keeps lines of text straight while a model flattens a photographed page. It needs only the text boxes that layout datasets already include.</p><div data-flatten></div><div data-results></div><p class="small">Characters read wrongly by Tesseract on synthetic test pages. On 130 real phone photos I found no reliable difference yet, and that’s what I want to solve next.</p><p><b>Layout-Consistency Loss: Free Geometric Supervision for Document Image Dewarping.</b> First author. Under review at Array (Elsevier), 2026. <a href="https://github.com/emad200105/layout-consistency-dewarping">Paper and code</a></p><p><b>Navigating the Tech Landscape: Career Counseling for Aspiring Computer Scientists.</b> Second author. Springer LNNS, 2026. <a href="https://doi.org/10.1007/978-981-96-8895-1_41">Read it</a></p>`,
  ],
  nirbhor: [
    'Nirbhor',
    `<p class="big">40 of 40 questions right, with no internet</p><p>Nirbhor answers bank questions in English, Bangla and Banglish on one offline computer. An online model 30 times larger got 30.</p><div data-chat></div><p class="small">Real logged replies. The bank is fictional, and the system was tuned on these 40 questions. <a href="https://github.com/emad200105/nirbhor-bank-offline-assistant">See the experiments</a></p>`,
  ],
  food: [
    'Food detection',
    `<p class="big">24 local foods, found in real photos</p><p>In a team of four, I trained YOLOv8 with a dataset of 5,800 images. It scored 92.8% mAP50 on 583 validation photos.</p><div class="two"><figure><img src="img/food/puri.webp" alt="Two puris, each boxed by the model"><span class="hit" style="left:48.6%;top:17.7%;width:24.1%;height:28.7%"><b>puri 96%</b></span><span class="hit low" style="left:35.3%;top:44.5%;width:25.5%;height:32.7%"><b>puri 97%</b></span></figure><figure><img src="img/food/kacchi.webp" alt="A plate of kacchi boxed by the model"><span class="hit" style="left:.1%;top:9.4%;width:94.6%;height:78.1%"><b>kacchi 92%</b></span></figure></div>`,
  ],
  open: [
    'Open source',
    `<p class="big">Three merged pull requests in vidsearch</p><p>vidsearch uses AI vision models to search inside videos in plain English. I fixed a Windows crash and expanded its automated tests to 15 combinations of Python version and operating system.</p><p><a href="https://github.com/Md-Sifat-Bin-Jibon/vidsearch/pulls?q=is%3Apr+author%3Aemad200105">See my pull requests</a></p>`,
  ],
  contact: [
    'Contact',
    `<p class="big">I’m looking for AI research and engineering roles.</p><p><a class="mail" href="mailto:emad200105@gmail.com">emad200105@gmail.com</a></p><p><a data-cv href="Md_Abu_Hasnat_CV.pdf">Open my CV</a></p><p class="links" data-links></p>`,
  ],
};
const dialog = document.createElement('dialog');
dialog.className = 'panel';
document.body.append(dialog);
window.openPanel = (id) => {
  const [title, html] = PANELS[id];
  dialog.innerHTML = `<header><h2>${title}</h2><button type="button" aria-label="Close">×</button></header><div class="inner">${html}</div>`;
  dialog.querySelector('button').onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  setupAll(dialog);
};
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
