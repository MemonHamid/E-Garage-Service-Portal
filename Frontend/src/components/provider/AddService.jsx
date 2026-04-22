import { useState } from "react";
import axios from "axios";

function AddService() {
  const [data, setData] = useState({ title: "", price: "" });
  const [file, setFile] = useState(null);

  const handleSubmit = async () => {
    const token = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("price", data.price);
    formData.append("image", file);

    await axios.post(
      "http://localhost:3000/api/services/add",
      formData,
      {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    alert("Service Added ✅");
  };

  return (
    <div className="p-4">
      <h2>Add Service</h2>

      <input
        placeholder="Title"
        className="border p-2 mb-2"
        onChange={(e) =>
          setData({ ...data, title: e.target.value })
        }
      />

      <input
        placeholder="Price"
        className="border p-2 mb-2"
        onChange={(e) =>
          setData({ ...data, price: e.target.value })
        }
      />

      <input type="file" onChange={(e) => setFile(e.target.files[0])} />

      <button onClick={handleSubmit} className="bg-blue-500 text-white p-2 mt-2">
        Add Service
      </button>
    </div>
  );
}

export default AddService;