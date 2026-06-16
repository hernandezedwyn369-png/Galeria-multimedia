require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");

const Multimedia = require("./models/Multimedia");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("✅ MongoDB conectado"))
.catch(err => console.log("❌ Error MongoDB:", err));


// CONFIGURACIÓN MULTER
const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads"));
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }

});

const upload = multer({ storage });


// PÁGINA PRINCIPAL
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});


// CREATE
app.post(
  "/api/multimedia",
  upload.fields([
    { name: "imagen" },
    { name: "audio" }
  ]),
  async (req, res) => {

    try {

      const nuevo = new Multimedia({
        titulo: req.body.titulo,
        descripcion: req.body.descripcion,
        imagenUrl: "/uploads/" + req.files.imagen[0].filename,
        audioUrl: "/uploads/" + req.files.audio[0].filename
      });

      await nuevo.save();

      res.redirect("/");

    } catch (error) {

      console.log(error);
      res.status(500).send("Error al guardar");

    }

  }
);


// READ
app.get("/api/multimedia", async (req, res) => {

  try {

    const datos = await Multimedia.find().sort({
      fechaCreacion: -1
    });

    res.json(datos);

  } catch (error) {

    console.log(error);
    res.status(500).send("Error al obtener datos");

  }

});


// READ ONE
app.get("/api/multimedia/:id", async (req, res) => {

  try {

    const elemento =
    await Multimedia.findById(req.params.id);

    res.json(elemento);

  } catch (error) {

    console.log(error);
    res.status(500).send("Error al buscar");

  }

});


// UPDATE
app.put("/api/multimedia/:id", async (req, res) => {

  try {

    await Multimedia.findByIdAndUpdate(
      req.params.id,
      {
        titulo: req.body.titulo,
        descripcion: req.body.descripcion
      }
    );

    res.json({
      mensaje: "Actualizado correctamente"
    });

  } catch (error) {

    console.log(error);
    res.status(500).send("Error al actualizar");

  }

});


// DELETE
app.delete("/api/multimedia/:id", async (req, res) => {

  try {

    await Multimedia.findByIdAndDelete(
      req.params.id
    );

    res.json({
      mensaje: "Elemento eliminado"
    });

  } catch (error) {

    console.log(error);
    res.status(500).send("Error al eliminar");

  }

});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor iniciado en puerto ${PORT}`);
});

