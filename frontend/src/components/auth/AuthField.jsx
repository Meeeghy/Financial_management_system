export default function AuthField({ label, id, action, trailing, children, ...input }) {
  return (
    <div className="auth-field">
      <div className="auth-field-label"><label htmlFor={id}>{label}</label>{action}</div>
      <div className={`auth-input${trailing ? ' has-trailing' : ''}`}>
        <input id={id} {...input} />
        {trailing}
      </div>
      {children}
    </div>
  );
}
