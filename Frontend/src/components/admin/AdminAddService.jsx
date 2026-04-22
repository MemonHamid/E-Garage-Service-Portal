import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function AdminAddService() {
  const [services, setServices] = useState([]);
  const navigate = useNavigate();

  // fetch services
  const fetchServices = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/services");
      const data = await res.json();
      setServices(data);
    } catch (err) {
      toast.error("Failed to load services ❌");
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // delete service
  const deleteService = async (id) => {
    try {
      await fetch(`http://localhost:3000/api/services/${id}`, {
        method: "DELETE",
      });

      toast.success("Service Deleted ✅");

      // refresh list
      fetchServices();
    } catch (err) {
      toast.error("Delete failed ❌");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* Sidebar */}
      <div className="w-64 bg-black text-white p-5">
        <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>

        <ul className="space-y-4">
          <li onClick={() => navigate("/admin/dashboard")} className="cursor-pointer">Dashboard</li>
          <li onClick={() => navigate("/admin/services")} className="cursor-pointer text-yellow-400">Services</li>
          <li onClick={() => navigate("/admin/bookings")} className="cursor-pointer">Bookings</li>
          <li onClick={() => navigate("/admin/users")} className="cursor-pointer">Users</li>
        </ul>

        <button
          onClick={() => navigate("/admin/add-service")}
          className="mt-6 bg-green-500 w-full py-2 rounded"
        >
          + Add Service
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-6">
        <h1 className="text-2xl font-bold mb-4">All Services</h1>

        {services.length > 0 ? (
          <div className="grid grid-cols-3 gap-6">

            {services.map((service) => (
              <div
                key={service._id}
                className="bg-white p-4 rounded-2xl shadow"
              >

                {/* IMAGE */}
                {service.image && (
                  <img
                    src={`http://localhost:3000/uploads/${service.image}`}
                    alt=""
                    className="w-full h-40 object-cover rounded mb-3"
                  />
                )}

                {/* NAME */}
                <h2 className="text-lg font-bold">{service.name}</h2>

                {/* PRICE */}
                <p className="text-gray-600">₹{service.price}</p>

                {/* DESC */}
                <p className="text-sm text-gray-500 mt-1">
                  {service.description}
                </p>

                {/* DELETE */}
                <button
                  onClick={() => deleteService(service._id)}
                  className="mt-3 bg-red-500 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>

              </div>
            ))}

          </div>
        ) : (
          <p>No services found</p>
        )}
      </div>
    </div>
  );
}

export default AdminAddService;