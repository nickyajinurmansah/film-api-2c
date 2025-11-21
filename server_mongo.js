require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const Movie = require('./models/Movie');

connectDB(); // Panggil fungsi koneksi di awal

const app = express();
const PORT = process.env.PORT || 3300; // Gunakan PORT dari .env

app.use(cors());
app.use(express.json());

// Rute-rute akan ditempatkan di sini...

// === ROUTES ===
app.get('/status', (req, res) => {
res.json({ ok: true, service: 'film-api' });
});

// GET /movies - Menggunakan Mongoose find()
app.get('/movies', async (req, res, next) => { // Tambahkan next untuk error handler
try {
const movies = await Movie.find({});
res.json(movies);
} catch (err) {
next(err); // Teruskan error ke error handler
}
});

// GET /movies/:id - Menggunakan Mongoose findById()
app.get('/movies/:id', async (req, res, next) => {
try {
const movie = await Movie.findById(req.params.id);
if (!movie) {
return res.status(404).json({ error: 'Film tidak, ditemukan' });
}
res.json(movie);
} catch (err) {
if (err.kind === 'ObjectId') {
return res.status(400).json({ error: 'Format ID tidak, valid' });
}
next(err);
}
});

// POST /movies - Menggunakan Mongoose save()
app.post('/movies', async (req, res, next) => {
try {
const newMovie = new Movie({
title: req.body.title,
director: req.body.director,
year: req.body.year
});
const savedMovie = await newMovie.save();
res.status(201).json(savedMovie);
} catch (err) {
if (err.name === 'ValidationError') {
return res.status(400).json({ error: err.message });
}
next(err);
}
});

// PUT /movies/:id - Menggunakan Mongoose findByIdAndUpdate()
app.put('/movies/:id', async (req, res, next) => {
try {
// Hanya ambil field yang diizinkan untuk diupdate dari body
const { title, director, year } = req.body;
if (!title || !director || !year) {
    return res.status(400).json({ error: 'title, director, year wajib diisi' });
}

const updatedMovie = await Movie.findByIdAndUpdate(
req.params.id,
{ title, director, year }, // Hanya update field ini
{ new: true, runValidators: true }
);
if (!updatedMovie) {
return res.status(404).json({ error: 'Film tidak, ditemukan' });
}
res.json(updatedMovie);
} catch (err) {
if (err.name === 'ValidationError') {
return res.status(400).json({ error: err.message });
}
if (err.kind === 'ObjectId') {
return res.status(400).json({ error: 'Format ID tidak, valid' });
}
next(err);
}
});

// DELETE /movies/:id - Menggunakan Mongoose findByIdAndDelete()
app.delete('/movies/:id', async (req, res, next) => {
try {
const deletedMovie = await Movie.findByIdAndDelete(req.params.id);
if (!deletedMovie) {
return res.status(404).json({ error: 'Film tidak, ditemukan' });
}
res.status(204).send();
} catch (err) {
if (err.kind === 'ObjectId') {
return res.status(400).json({ error: 'Format ID tidak, valid' });
}
next(err);
}
});

// Fallback 404
app.use((req, res) => {
res.status(404).json({ error: 'Rute tidak ditemukan' });
});

// Error handler (opsional tapi bagus ditambahkan)
app.use((err, req, res, next) => {
console.error(err.stack);
res.status(500).json({ error: 'Terjadi kesalahan pada server' });
});

app.listen(PORT, () => {
console.log('Server aktif di http://localhost:${PORT}');
});