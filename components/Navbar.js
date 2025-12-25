import Link from 'next/link';

const Navbar = () => {
  return (
    <nav style={styles.nav}>
      <div style={styles.logo}>
        <Link href="/">PMG ATACADISTA</Link>
      </div>
      
      <div style={styles.menu}>
        <Link href="/" style={styles.menuItem}>🏠 Catálogo</Link>
        <Link href="/prospectar-clientes" style={styles.menuItem}>
          🔍 Prospecção de Clientes
        </Link>
        <Link href="/carrinho" style={styles.menuItem}>🛒 Carrinho</Link>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    backgroundColor: '#095400',
    color: 'white'
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold'
  },
  menu: {
    display: 'flex',
    gap: '30px'
  },
  menuItem: {
    color: 'white',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '16px',
    padding: '10px 15px',
    borderRadius: '5px',
    transition: 'background-color 0.3s'
  }
};

export default Navbar;