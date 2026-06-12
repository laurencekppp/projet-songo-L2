# 🔬 Mixed Data Analysis Toolkit

Application Streamlit complète pour l'analyse de données mixtes (numériques + catégorielles).

## ⚡ Lancement rapide

```bash
# 1. Installer les dépendances
pip install -r requirements.txt

# 2. Lancer l'application
streamlit run app.py
```

## 🗂 Structure

```
data_toolkit/
├── app.py                  # Application principale Streamlit
├── requirements.txt
└── modules/
    ├── loader.py           # Chargement & détection des types
    ├── stats.py            # Statistiques descriptives
    ├── viz.py              # Visualisations Plotly
    ├── ml.py               # Pipelines ML
    └── export.py           # Export Excel / CSV / JSON
```

## 📋 Fonctionnalités

### 📋 Overview
- Aperçu des données brutes (100 premières lignes)
- Schéma de colonnes (type, non-null, uniques)
- Heatmap des valeurs manquantes

### 📊 Statistics
- Stats descriptives étendues : mean, std, percentiles, skewness, kurtosis, CV, IQR, outliers
- Fréquences & pourcentages cumulés pour les colonnes catégorielles
- Tableau de détection des outliers (méthode IQR)

### 📈 Visualisations
| Plot | Description |
|------|-------------|
| Distributions | Histogramme + KDE pour chaque colonne numérique |
| Matrice de corrélation | Heatmap Pearson (triangle inférieur) |
| Barres catégorielles | Effectifs avec groupement optionnel |
| Scatter matrix | Toutes paires de variables numériques |
| Boxplots | Détection visuelle des outliers, groupement possible |

### 🤖 Machine Learning
| Mode | Algorithmes |
|------|-------------|
| Clustering | K-Means + courbe elbow + silhouette |
| PCA | Variance expliquée + loadings + scatter 2D |
| Classification | Random Forest, Gradient Boosting, Logistic Reg, KNN |
| Régression | Random Forest, Gradient Boosting, Ridge, Lasso |

Prétraitement automatique des données mixtes : imputation + encodage ordinal + standardisation.

### 📤 Export
- CSV nettoyé
- Rapport Excel multi-feuilles (résumé, stats, manquants, fréquences)
- Schéma JSON
- Sous-ensemble filtré via requête pandas

## 🗃 Formats d'entrée supportés
- `.csv` (encodages : UTF-8, Latin-1, CP1252)
- `.xlsx` / `.xls`
- `.json`

## 📦 Datasets démo intégrés
- **Titanic** — survie passagers (mixte : âge, classe, sexe…)
- **Tips** — pourboires restaurant (numériques + catégoriels)
- **Penguins** — mesures morphologiques (avec manquants)
- **Diamonds** — gemmes (grand dataset, échantillonné à 2 000 lignes)
