
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  type Intervention,
  interventionApi
} from "@/api/intervention.api";

import {
  type Farm,
  farmApi
} from "@/api/farm.api";

import {
  type Building,
  buildingApi
} from "@/api/building.api";

import DashLayout from "@/layouts/DashLayout";

import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";

import Select from "@/components/form/Select";
import Label from "@/components/form/Label";
import Inputfield from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";

import axios from "axios";
import { formatDateInput } from "@/utils/date";

export default function InterventionCreate() {

  const { id } = useParams();
  const navigate = useNavigate();

  // Etats
  const [farms, setFarms] = useState<Farm[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);

  const [selectedFarmId, setSelectedFarmId] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isEdit = !!id;

  // Formulaire
  const [form, setForm] = useState<Omit<Intervention, "id">>({
    date_intervention: "",
    symptomes: "",
    diagnostic: "",
    traitement: "",
    observation: "",
    farm_id: "",
    building_id: "",
    prescription: ""
  });

  // Options des fermes
  const optionFarm = farms.map((farm) => ({
    value: String(farm.id),
    label: farm.name
  }));

  // Filtrer les bâtiments selon la ferme
  const filteredBuildings = buildings.filter(
    (building) =>
      String(building.farm_id) === String(selectedFarmId)
  );

  // Options des bâtiments
  const optionBuildings = filteredBuildings.map((building) => ({
    value: String(building.id),
    label: building.name
  }));

  // Modification des champs
  const handleChange = (field: keyof Omit<Intervention, "id">, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [field]: ""
    }));
  };

  // Sélection de la ferme
  const handleSelectFarm = (value: string) => {

    setSelectedFarmId(value);

    setForm((prev) => ({
      ...prev,
      farm_id: value,
      building_id: ""
    }));

    setFieldErrors((prev) => ({
      ...prev,
      farm_id: "",
      building_id: ""
    }));
  };

  // Sélection du bâtiment
  const handleSelectBuilding = (value: string) => {

    setForm((prev) => ({
      ...prev,
      building_id: value
    }));

    setFieldErrors((prev) => ({
      ...prev,
      building_id: ""
    }));
  };

  // Chargement des fermes et bâtiments
  useEffect(() => {

    const fetchData = async () => {
      try {

        const [farmData, buildingData] = await Promise.all([
          farmApi.getAll(),
          buildingApi.getAll()
        ]);

        if (farmData !== null) {
          setFarms(farmData);
        }

        if (buildingData !== null) {
          setBuildings(buildingData);
        }

      } catch (err) {
        console.error("Erreur de chargement :", err);
        setError("Impossible de charger les fermes et les bâtiments.");
      }
    };

    fetchData();

  }, []);

  // Chargement de l'intervention en mode modification
  useEffect(() => {

    if (!id) return;

    const fetchIntervention = async () => {

      try {

        setLoading(true);
        setError(null);

        const data = await interventionApi.getById(id);

        if (!data) {
          setError("Intervention introuvable.");
          return;
        }

        const farmId = String(data.farm_id ?? "");
        const buildingId = String(data.building_id ?? "");

        setSelectedFarmId(farmId);

        setForm({
          date_intervention: data.date_intervention
            ? formatDateInput(data.date_intervention)
            : "",

          symptomes: data.symptomes ?? "",
          diagnostic: data.diagnostic ?? "",
          traitement: data.traitement ?? "",
          observation: data.observation ?? "",

          farm_id: farmId,
          building_id: buildingId,

          prescription: data.prescription ?? ""
        });

      } catch (err) {

        console.error("Erreur :", err);

        setError("Impossible de récupérer l'intervention.");

      } finally {

        setLoading(false);

      }
    };

    fetchIntervention();

  }, [id]);

  // Validation et soumission
  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    setError(null);

    const errors: Record<string, string> = {};

    if (!form.farm_id) {
      errors.farm_id = "Veuillez sélectionner une ferme.";
    }

    if (!form.building_id) {
      errors.building_id = "Veuillez sélectionner un bâtiment.";
    }

    if (!form.date_intervention.trim()) {
      errors.date_intervention = "La date d'intervention est obligatoire.";
    }

    if (!form.symptomes.trim()) {
      errors.symptomes = "Les symptômes sont obligatoires.";
    }

    if (!form.diagnostic.trim()) {
      errors.diagnostic = "Le diagnostic est obligatoire.";
    }

    if (!form.traitement.trim()) {
      errors.traitement = "Le traitement est obligatoire.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {

      if (isEdit) {

        await interventionApi.update(id!, form);

      } else {

        await interventionApi.create(form);

      }

      navigate("/interventions");

    } catch (err) {

      console.error("Erreur :", err);

      if (axios.isAxiosError(err)) {

        const message =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Une erreur est survenue.";

        setError(message);

      } else {

        setError("Une erreur inattendue est survenue.");

      }

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    } finally {

      setLoading(false);

    }
  };

  // Affichage
  return (
    <DashLayout>

      <PageMeta
        title={isEdit ? "Modifier une intervention" : "Ajouter une intervention"}
        description="Intervention"
      />

      <PageBreadcrumb pageTitle="Intervention" />

      <ComponentCard
        title="Intervention"
        desc={isEdit ? "Modifier une intervention" : "Créer une intervention"}
      >

        {/* Erreur générale */}
        {error && (
          <div className="p-3 mb-4 rounded bg-red-100 border border-red-300">
            <span className="text-red-600">{error}</span>
          </div>
        )}

        {/* Erreurs de validation */}
        {Object.keys(fieldErrors).length > 0 && (
          <div className="mb-4 rounded border border-red-300 bg-red-50 p-4">

            <h3 className="mb-2 font-semibold text-red-700">
              Veuillez corriger les erreurs suivantes :
            </h3>

            <ul className="list-disc pl-5 text-red-600">
              {Object.entries(fieldErrors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>

          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-12 gap-4">

            {/* Ferme */}
            <div className="col-span-12 md:col-span-6">

              <Label htmlFor="farm_id">
                Ferme *
              </Label>

              <Select
                name="farm_id"
                options={optionFarm}
                placeholder="Sélectionner une ferme"
                onChange={handleSelectFarm}
                defaultValue={form.farm_id}
              />

              {fieldErrors.farm_id && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.farm_id}
                </small>
              )}

            </div>

            {/* Bâtiment */}
            <div className="col-span-12 md:col-span-6">

              <Label htmlFor="building_id">
                Bâtiment *
              </Label>

              <Select
                name="building_id"
                options={optionBuildings}
                placeholder="Sélectionner un bâtiment"
                onChange={handleSelectBuilding}
                defaultValue={form.building_id}
              />

              {fieldErrors.building_id && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.building_id}
                </small>
              )}

            </div>

            {/* Date */}
            <div className="col-span-12">

              <Label htmlFor="date_intervention">
                Date d'intervention *
              </Label>

              <Inputfield
                name="date_intervention"
                type="date"
                value={form.date_intervention}
                onChange={(e) =>
                  handleChange("date_intervention", e.target.value)
                }
              />

              {fieldErrors.date_intervention && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.date_intervention}
                </small>
              )}

            </div>

            {/* Symptômes */}
            <div className="col-span-12">

              <Label htmlFor="symptomes">
                Symptômes *
              </Label>

              <TextArea
                name="symptomes"
                placeholder="Décrire les symptômes..."
                value={form.symptomes}
                onChange={(value) => handleChange("symptomes", value)}
                rows={4}
              />

              {fieldErrors.symptomes && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.symptomes}
                </small>
              )}

            </div>

            {/* Diagnostic */}
            <div className="col-span-12">

              <Label htmlFor="diagnostic">
                Diagnostic *
              </Label>

              <TextArea
                name="diagnostic"
                placeholder="Saisir le diagnostic..."
                value={form.diagnostic}
                onChange={(value) => handleChange("diagnostic", value)}
                rows={4}
              />

              {fieldErrors.diagnostic && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.diagnostic}
                </small>
              )}

            </div>

            {/* Traitement */}
            <div className="col-span-12">

              <Label htmlFor="traitement">
                Traitement *
              </Label>

              <TextArea
                name="traitement"
                placeholder="Décrire le traitement appliqué..."
                value={form.traitement}
                onChange={(value) => handleChange("traitement", value)}
                rows={4}
              />

              {fieldErrors.traitement && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.traitement}
                </small>
              )}

            </div>

            {/* Observation */}
            <div className="col-span-12">

              <Label htmlFor="observation">
                Observations
              </Label>

              <TextArea
                name="observation"
                placeholder="Ajouter des observations..."
                value={form.observation}
                onChange={(value) => handleChange("observation", value)}
                rows={4}
              />

            </div>

          </div>

          {/* Boutons */}
          <div className="flex gap-3 mt-4">

            <button
              type="button"
              onClick={() => navigate("/interventions")}
              className="px-6 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
              disabled={loading}
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading
                ? "En cours..."
                : isEdit
                  ? "Mettre à jour"
                  : "Créer"
              }
            </button>

          </div>

        </form>

      </ComponentCard>

    </DashLayout>
  );
}
