export default function NotFound() {
  return (
    <div style={{ minHeight:'100vh', background:'#0f172a',
                  display:'flex', alignItems:'center',
                  justifyContent:'center', color:'white',
                  fontFamily:'sans-serif', textAlign:'center' }}>
      <div>
        <h1 style={{ fontSize:'80px', fontWeight:'900',
                     color:'#1e293b', margin:0 }}>404</h1>
        <p style={{ fontSize:'24px', fontWeight:'bold' }}>Page Not Found</p>
        <a href="/login" style={{ color:'#60a5fa' }}>Go to Login</a>
      </div>
    </div>
  );
}