import {
  Cover, Contents, About, Skills, Career, Projects, Services, Education, Contact,
} from './Pages';

export { BackCover } from './Pages';

// Book order. `intro` appears on the chapter page facing each page.
export const pages = [
  { id: 'cover', title: 'Cover', Component: Cover, isCover: true },
  { id: 'contents', title: 'Contents', Component: Contents, intro: 'A quick map of what’s inside.' },
  { id: 'about', title: 'About', Component: About, intro: 'Who I am and how I like to work.' },
  { id: 'skills', title: 'Skills', Component: Skills, intro: 'The tools I reach for every day.' },
  { id: 'career', title: 'Career', Component: Career, intro: 'Where I’ve worked and what I shipped.' },
  { id: 'projects', title: 'Projects', Component: Projects, intro: 'A few things I’m proud of.' },
  { id: 'services', title: 'Services', Component: Services, intro: 'How I can help your team or product.' },
  { id: 'education', title: 'Education', Component: Education, intro: 'Where my formal training comes from.' },
  { id: 'contact', title: 'Contact', Component: Contact, intro: 'The last page, and hopefully the first step.' },
];
