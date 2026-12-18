
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { type Farm, farmApi } from "@/api/farm.api";

import { type Pays, paysApi } from "@/api/pays.api";
import { type Ville, villeApi } from "@/api/ville.api";

import DashLayout from "@/layouts/DashLayout";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Inputfield from "@/components/form/input/InputField";
import Select from "@/components/form/Select";

import { useAuth } from "@/context/authContext";
import axios from "axios";

export default function BuildingCreate() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { role } = useAuth();

  const isVeterinaire = role === "veterinaire";
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);

  const [pays, setPays] = useState<Pays[]>([]);

  const [ville, setVilles] = useState<Ville[]>([]);

  const [error, setError] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string>
  >({});

  const [form, setForm] = useState<Omit<Farm, "id">>({
    name: "",
    pays_id: "",
    ville_id: "",
    adresse: "",
  
  });

  // =========================================
  // FORM HANDLER
  // =========================================

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));

    setFieldErrors(prev => ({
      ...prev,
      [field]: ""
    }));
  };

  //Pays
  const handleSelectPays = (value: string) => {
    console.log("Selected value:", value);
    setForm((prev) => ({
      ...prev,
      pays_id: value,
      ville_id: ""
    }));
    

  };

  // =========================================
  // LOAD PAYS
  // =========================================
    useEffect(() => {
        paysApi.getAll().then(data => {
      console.log(data)
      if(data !== null) setPays( data)
    })  
  }, []);
  const optionPays = pays.map(a => ({ value: a.id, label: a.nom }));


  //Pays
  const handleSelectVille = (value: string) => {
    console.log("Selected value:", value);
    setForm((prev) => ({
      ...prev,
      ville_id: value,
      
    }));   
  };

  // =========================================
  // villes
  // =========================================
    useEffect(() => {
    if (!form.pays_id) {
        setVilles([]);
        return;
    }

    const fetchVilles = async () => {
        try {
        const data = await villeApi.getAll();

        if (data !== null) {
            const villesFiltrees = data.filter(
            (v) => String(v.pays_id) === String(form.pays_id)
            );

            setVilles(villesFiltrees);
        }
        } catch (error) {
        console.error("Erreur chargement des villes :", error);
        setVilles([]);
        }
    };

    fetchVilles();
    }, [form.pays_id]);

  const optionVille = ville.map(a => ({ value: a.id, label: a.nom }));

  // =========================================
  // LOAD FARM
  // =========================================

  useEffect(() => {
    if (!isEdit || !id) return;

    let cancelled = false;

    const fetchFarm = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await farmApi.getById(id);

        console.log("farm reçu :", data);

        if (!data) {
          setError("Ferme introuvable.");
          return;
        }

        if (cancelled) return;
        
        setForm({
          name: data.name ?? "",
          pays_id: String(data.pays_id ?? ""),

          ville_id: data.ville_id,

          adresse: String(data.adresse ?? ""),

        
        });

        console.log('form', data)
      

      } catch (err) {
        console.error("Erreur chargement bâtiment :", err);

        if (!cancelled) {
          setError(
            axios.isAxiosError(err)
              ? err.response?.data?.message ??
                "Impossible de récupérer le bâtiment."
              : "Une erreur est survenue."
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchFarm();

    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  // =========================================
  // VALIDATION
  // =========================================

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!form.name.trim()) {
      errors.name = "Le nom du bâtiment est obligatoire.";
    }

    if (!form.adresse.trim()) {
      errors.adresse = "L'adresse est obligatoire.";
    }

    if (!form.pays_id.trim()) {
      errors.pays_id = "Veuillez sélectionner un pays.";
    }


    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // =========================================
  // SUBMIT
  // =========================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);

    if (!validateForm()) return;

    setLoading(true);

    try {
      console.log("Données envoyées :", form);

      if (isEdit && id) {
        await farmApi.update(id, form);
      } else {
        await farmApi.create(form);
      }

      navigate("/farms");

    } catch (err) {
      console.error("Erreur :", err);

      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
          err.response?.data?.error ??
          "Une erreur est survenue."
        );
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

  // =========================================
  // ACCESS CONTROL
  // =========================================

  if (isVeterinaire) {
    return (
      <DashLayout>
        <div className="p-4 text-red-600">
          Vous n'avez pas les autorisations nécessaires
          pour accéder à cette page.
        </div>
      </DashLayout>
    );
  }

  // =========================================
  // RENDER
  // =========================================

  return (
    <DashLayout>
      <PageMeta
        title={isEdit ? "Modifier un bâtiment" : "Ajouter une ferme"}
        description="Gestion des bâtiments"
      />

      <PageBreadcrumb pageTitle="Ferme" />

      <ComponentCard
        title="Bâtiment"
        desc={
          isEdit
            ? "Modifier une ferme"
            : "Ajouter une ferme"
        }
      >
        {error && (
          <div className="p-3 mb-4 rounded bg-red-100 border border-red-300">
            <span className="text-red-600">{error}</span>
          </div>
        )}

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

        {loading && isEdit ? (
          <p className="py-4 text-gray-500">
            Chargement du bâtiment...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-12 gap-4">

              {/* NOM */}

              <div className="col-span-12 md:col-span-12">
                <Label htmlFor="name">Nom *</Label>

                <Inputfield
                  name="name"
                  placeholder="Nom du bâtiment"
                  value={form.name ?? ""}
                  onChange={e =>
                    handleChange("name", e.target.value)
                  }
                />

                {fieldErrors.name && (
                  <small className="text-red-500">
                    {fieldErrors.name}
                  </small>
                )}
              </div>

              {/* FERME */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="pays_id">Pays *</Label>

                <Select
                  name="pays_id"
                  options={optionPays}
                  placeholder="Sélectionner un pays"
                  onChange={handleSelectPays}
                  
                  value={String(form.pays_id ?? "")}
                />

                {fieldErrors.pays_id && (
                  <small className="text-red-500">
                    {fieldErrors.pays_id}
                  </small>
                )}
              </div>

              {/* SOUCHE */}

              <div className="col-span-12 md:col-span-6">
                <Label htmlFor="ville_id">Ville *</Label>

                <Select
                  name="souche_id"
                  options={optionVille}
                  placeholder="Sélectionner une ville"
                  onChange={handleSelectVille}
                  value={String(form.ville_id ?? "")}
                />

                {fieldErrors.ville_id && (
                  <small className="text-red-500">
                    {fieldErrors.ville_id}
                  </small>
                )}
              </div>

              {/* CAPACITE */}

              <div className="col-span-12 md:col-span-12">
                <Label htmlFor="adresse">Adresse</Label>

                <Inputfield
                  name="adresse"
                  type="text"
                  placeholder=""
                  value={form.adresse ?? ""}
                  onChange={e =>
                    handleChange("adresse", e.target.value)
                  }
                />

                {fieldErrors.adresse && (
                  <small className="text-red-500">
                    {fieldErrors.adresse}
                  </small>
                )}
              </div>


            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 mt-4 text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading
                ? "En cours..."
                : isEdit
                  ? "Mettre à jour"
                  : "Créer"}
            </button>

          </form>
        )}
      </ComponentCard>
    </DashLayout>
  );
}
