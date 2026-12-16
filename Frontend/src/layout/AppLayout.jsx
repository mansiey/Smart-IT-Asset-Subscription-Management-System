import { NavLink, Outlet } from 'react-router-dom';

const AppLayout = () => {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <p className="brand">PayAssured</p>
        <p className="brand-sub">IT Asset &amp; Subscriptions</p>
        <nav>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/employees">Employees</NavLink>
          <NavLink to="/assets">IT Assets</NavLink>
          <NavLink to="/subscriptions">Subscriptions</NavLink>
        </nav>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
