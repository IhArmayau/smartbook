export const metadata = {
  title: "SmartBook",
  description: "Yusuf Ashafa Provision",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f6f7f9" }}>
        {children}
      </body>
    </html>
  );
}
