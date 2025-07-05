const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Connexion à la base MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // mets ton mot de passe ici si nécessaire
  database: 'produitdb'
});

db.connect((err) => {
  if (err) {
    console.error('Erreur de connexion à MySQL :', err);
    return;
  }
  console.log('✅ Connecté à la base de données MySQL');
});

// ========================
// 🔹 ROUTES DE L’API 🔹
// ========================

// ➕ Ajouter un produit
app.post('/produits', (req, res) => {
  const { numProduit, design, prix, quantite } = req.body;
  const sql = 'INSERT INTO produit SET ?';
  db.query(sql, { numProduit, design, prix, quantite }, (err, result) => {
    if (err) {
      console.error('Erreur d’insertion :', err);
      return res.status(500).json({ error: 'Erreur lors de l’insertion' });
    }
    res.status(201).json({ message: 'Produit ajouté', id: result.insertId });
  });
});

// 📋 Lister tous les produits avec montant
app.get('/produits', (req, res) => {
  const sql = 'SELECT *, (prix * quantite) AS montant FROM produit';
  db.query(sql, (err, rows) => {
    if (err) {
      console.error('Erreur de récupération :', err);
      return res.status(500).json({ error: 'Erreur lors de la récupération' });
    }
    res.json(rows);
  });
});

// ✏️ Modifier un produit
app.put('/produits/:id', (req, res) => {
  const id = req.params.id;
  const { prix, quantite, design } = req.body;

  const sql = 'UPDATE produit SET prix = ?, quantite = ?, design = ? WHERE numProduit = ?';
  db.query(sql, [prix, quantite, design, id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Produit modifié avec succès' });
  });
});


// 🗑️ Supprimer un produit
app.delete('/produits/:id', (req, res) => {
  const sql = 'DELETE FROM produit WHERE numProduit = ?';
  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.error('Erreur de suppression :', err);
      return res.status(500).json({ error: 'Erreur lors de la suppression' });
    }
    res.json({ message: 'Produit supprimé' });
  });
});

// 📊 Statistiques : min, max, total
app.get('/stats', (req, res) => {
  const sql = `
    SELECT 
      MIN(prix * quantite) AS montantMin, 
      MAX(prix * quantite) AS montantMax, 
      SUM(prix * quantite) AS montantTotal 
    FROM produit
  `;
  db.query(sql, (err, rows) => {
    if (err) {
      console.error('Erreur stats :', err);
      return res.status(500).json({ error: 'Erreur lors du calcul des stats' });
    }
    res.json(rows[0]);
  });
});

// ========================
// 🔹 DÉMARRER LE SERVEUR 🔹
// ========================
app.listen(PORT, () => {
  console.log(`🚀 API en cours sur http://localhost:${PORT}`);
});
