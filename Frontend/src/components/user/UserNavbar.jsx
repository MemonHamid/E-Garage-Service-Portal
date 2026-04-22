function UserNavbar() {
  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="bg-black/70 text-white p-4 flex justify-between items-center">

      {/* LOGO */}
      <h1 className="text-xl font-bold">
        eGarage 🚗
      </h1>

      {/* MENU */}
      <div className="flex gap-4 items-center">

        <span>User Panel</span>

        <button
          onClick={handleLogout}
          className="bg-red-500 px-4 py-1 rounded hover:bg-red-600 transition"
        >
          Logout
        </button>

      </div>

    </div>
  );
}

export default UserNavbar;