import './globals.css';

export const metadata = {
  title: 'VSM Thane - AI Chatbot',
  description: 'Chat with VSM AI Assistant',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
