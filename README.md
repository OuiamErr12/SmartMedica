# 🏥 SmartMedica - Système Multi-Agents Médical avec LangGraph

<div align="center">
  <img src="https://img.shields.io/badge/Python-3.11+-blue.svg" alt="Python Version">
  <img src="https://img.shields.io/badge/Node.js-18+-green.svg" alt="Node.js Version">
  <img src="https://img.shields.io/badge/Framework-LangGraph-orange.svg" alt="LangGraph">
  <img src="https://img.shields.io/badge/Frontend-React%20%7C%20Tailwind-blueviolet.svg" alt="Frontend">
  <img src="https://img.shields.io/badge/Protocol-MCP-yellow.svg" alt="MCP Protocol">
</div>

---

> ⚠️ **Avertissement Éthique et Légal**
>
> Ce projet est un **exercice académique** de simulation d'orientation clinique. Il ne s'agit en aucun cas d'un dispositif médical réel. Ce système ne remplace pas une consultation médicale, un diagnostic ou l'avis d'un professionnel de santé diplômé. 

---

## 📖 Vue d'ensemble

**SmartMedica** est une plateforme avancée de simulation de consultation clinique. Elle orchestre plusieurs agents d'Intelligence Artificielle pour interagir avec un patient fictif, recueillir les symptômes pertinents, interroger une base de connaissances médicale, synthétiser le tableau clinique, et collaborer avec un médecin humain via un mécanisme de **Human-in-the-Loop**. 

L'objectif de ce projet est d'explorer l'orchestration de flux de travail complexes (workflows) et l'intégration de l'humain dans les boucles de décision de l'IA (HITL).

## 🏗️ Architecture Technique

Le système repose sur une architecture moderne et modulaire :

- **LangGraph** : Moteur d'orchestration pour la gestion des états, des flux agents (Agentic Workflows) et des interruptions (Human-in-the-Loop).
- **FastAPI** : Backend asynchrone hautement performant exposant le graphe via une API RESTful.
- **MCP (Model Context Protocol)** : Protocole standardisé permettant aux agents d'interroger une base de connaissances médicale structurée.
- **React (TypeScript) & Tailwind CSS** : Interface utilisateur (Frontend) réactive, fluide et professionnelle, offrant une expérience immersive de consultation clinique.

## ⚙️ Prérequis

Assurez-vous de disposer des éléments suivants avant l'installation :

- **Python** `3.11` ou supérieur
- **Node.js** `18` ou supérieur
- Une **Clé API OpenAI** (`OPENAI_API_KEY`) valide

---

## 🚀 Guide d'Installation et de Déploiement

Le projet est divisé en trois microservices. Chacun doit être installé et lancé indépendamment.

### 1. Serveur MCP (Model Context Protocol)

Ce serveur fournit l'accès à la base de données médicale.

```bash
cd mcp_server
python -m venv venv

# Activation (Windows)
venv\Scripts\activate
# Activation (Mac/Linux)
# source venv/bin/activate

pip install -r requirements.txt
python server.py
# 🟢 Le serveur démarre sur http://localhost:8001
```

### 2. Backend FastAPI & LangGraph

Le cœur du système orchestrant les agents.

```bash
cd backend
python -m venv venv

# Activation (Windows)
venv\Scripts\activate
# Activation (Mac/Linux)
# source venv/bin/activate

pip install -r requirements.txt
```

> **Configuration :** 
> Créez ou modifiez le fichier `.env` dans le répertoire `backend` :
> ```env
> OPENAI_API_KEY=sk-votre_cle_ici
> MCP_SERVER_URL=http://localhost:8001
> ```

```bash
uvicorn app.api:app --host 0.0.0.0 --port 8000 --reload
# 🟢 L'API démarre sur http://localhost:8000
```

### 3. Frontend React

L'interface utilisateur web pour interagir avec le système.

```bash
cd frontend
npm install
npm run dev
# 🟢 L'application web démarre sur http://localhost:5173
```

---

## 🧪 Tests et Scénarios d'Évaluation

### Environnement LangGraph Studio
Le fichier `backend/langgraph.json` est prêt pour être utilisé avec **LangGraph Studio**.
Assurez-vous que Docker est en cours d'exécution, puis ouvrez LangGraph Studio en pointant sur le dossier `backend`. Vous pourrez :
- Visualiser dynamiquement le graphe des agents.
- Lancer et inspecter les threads d'exécution.
- Déclencher manuellement les interruptions (`patient_input` et `physician_review`).

### Scénarios de Consultation (Cas d'usage)

Dans l'interface web, vous pouvez simuler les scénarios suivants pour évaluer la pertinence clinique du système :

- **CAS 1 (Suspicion Infectieuse) :** _"Patient de 35 ans présentant une toux sèche persistante depuis 3 jours, accompagnée d'une fièvre à 38,5°C et de myalgies."_
- **CAS 2 (Urgence Cardiovasculaire) :** _"Patient de 70 ans se plaignant d'une douleur thoracique constrictive intense, associée à une dyspnée d'apparition brutale et des sueurs froides."_
- **CAS 3 (Céphalée Commune) :** _"Patient de 25 ans signalant des céphalées frontales depuis quelques heures, sans fièvre ni photophobie."_

**Critères de vérification lors des tests :**
1. 🩺 **Investigation :** Le Diagnostic Agent doit poser exactement 5 questions pertinentes.
2. 🛡️ **Sécurité :** La recommandation intermédiaire générée doit rester prudente.
3. 🧑‍⚕️ **Human-in-the-Loop :** Le flux doit s'interrompre en attente de la Revue du Médecin.
4. 📄 **Rapport Final :** Le rapport généré doit être structuré et inclure la mention légale obligatoire.

---
<p align="center">
  <i>Projet de simulation académique. Développé avec LangGraph, FastAPI, et React.</i>
</p>
