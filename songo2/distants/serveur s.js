const express = require('express')
const app = express()
const PORT = 3000
app.use(express.json());
app.use(express.static('public'));
app.get('/api/data',(req,res) => {
    res.json({message:'Bienvenue ici'});
});
app.listen(3000, () => {
    console.log("API running on http://localhost:${3000}")
})
app.post('/api/commencer', (req, res) => {
    const { premier } = req.body;
    res.json({ tourJoueur: premier === 'joueur' });
});