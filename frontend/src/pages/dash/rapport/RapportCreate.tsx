import { useState, useEffect } from "react";

import { useNavigate, useParams } from "react-router-dom";

import {type  Farm, farmApi } from "@/api/farm.api";
import {type  Building, buildingApi } from "@/api/building.api";
import {type  Rapport, rapportApi} from "@/api/rapport.api";

import { formatDateInput } from "@/utils/date";
import DashLayout from "@/layouts/DashLayout";

import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

import ComponentCard from "@/components/common/ComponentCard";

import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select"
import TextArea from "@/components/form/input/TextArea";
import axios from "axios";

export default function BuildingCreate() {
  const { id } = useParams()

  const [loading, setLoading] = useState(false);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [farmId, setFarmId] = useState<string>();
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});


  const isEdit =!!id;

  const[form, setForm] = useState<Omit<Rapport, 'id'>>({
    farm_id: '',
    building_id: '',
    activite: '',
    constat: '',
    nombre_affecte: '',
    nombre_oeuf_recolte: '',
    statut_suivi: '',
    date_suivi: '',
    action_effectuee: '',
    maladie_suspectee: ''
     

  });

  const navigate = useNavigate();

  const handleSelectFarm = (value: string) => {
    console.log("Selected value:", value);
    setFarmId(value) 
    setForm((prev) => ({
      ...prev,
      farm_id: value
    }));
  };

  // Farm
  useEffect(() => {
    farmApi.getAll().then(data => {
      console.log(data)
      if(data !== null) setFarms( data)
    })  
  }, []);
  const optionFarm = farms.map(a => ({ value: a.id, label: a.name }));

  //building
  const handleSelectBuilding = (value: string) => {
    console.log("Selected value:", value);
    setForm((prev) => ({
      ...prev,
      building_id: value
    })); 
  };

  useEffect(() => {
    buildingApi.getAll().then(data => {
      console.log(data)
      if(data !== null) setBuildings( data)
    })  
  }, []);
  const optionBuilding = buildings.map(a => ({ value: a.id, label: a.name }));
  

useEffect(() => {
  if (!id) return;

  const fetchRapport = async () => {
    try {
      setLoading(true);

      const data = await rapportApi.getById(id);

      if (data) {
        setForm({
          farm_id: String(data.farm_id ?? ""),
          building_id: String(data.building_id ?? ""),
          activite: data.activite ?? "",
          constat: data.constat ?? "",
          nombre_affecte: String(data.nombre_affecte ?? ""),
          nombre_oeuf_recolte: String(data.nombre_oeuf_recolte ?? ""),
          statut_suivi: data.statut_suivi ?? "",
          date_suivi: formatDateInput(data.date_suivi),
          action_effectuee: data.action_effectuee ?? "",
          maladie_suspectee: data.maladie_suspectee ?? ""
        });

        setFarmId(String(data.farm_id ?? ""));
      }

    } catch (error) {
      console.error("Erreur chargement rapport :", error);
      setError("Impossible de récupérer le rapport.");
    } finally {
      setLoading(false);
    }
  };

  fetchRapport();
}, [id]);



 
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  setLoading(true);
  setError(null);

      const errors: Record<string, string> = {};
    if (!form.date_suivi.trim()) {
      errors.quantite = "La dateest obligatoire";
    }

    
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setLoading(false);
      return;
    }

    setFieldErrors({});

  try {
    const payload = {
      farm_id: form.farm_id,
      building_id: form.building_id,
      activite: form.activite,
      constat: form.constat,
      nombre_affecte: form.nombre_affecte,
      nombre_oeuf_recolte: form.nombre_oeuf_recolte,
      statut_suivi: form.statut_suivi,
      date_suivi: form.date_suivi,
      action_effectuee: form.action_effectuee,
      maladie_suspectee: form.maladie_suspectee
    };

    console.log("Payload envoyé :", payload);

    if (isEdit && id) {
      await rapportApi.update(id, payload);
    } else {
      await rapportApi.create(payload);
    }

    navigate("/rapports");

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

  return (
    <DashLayout>
      <PageMeta
        title={isEdit ? "Modifier un Support" : " Ajouter un rapport"} 
       
        description="Support"
      />
      <PageBreadcrumb pageTitle="Rapport" />

      <ComponentCard  
        title= "Rapport"
        desc = {isEdit ? "Modifier" : "Créer"}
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



        <form onSubmit={handleSubmit} className="space-y-6">  

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-6">
              <Label htmlFor="farm_id"> Ferme *  </Label>
              <Select
                name="farm_id"
                options = {optionFarm}
                placeholder = "Select une ferme"
                
                onChange={handleSelectFarm}
                defaultValue= { isEdit ? farmId : ""}
              />
              {fieldErrors.farm_id && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.farm_id}
                </small>
              )}
            </div>


            <div className="col-span-12 md:col-span-6">
              <Label htmlFor="building_id"> Batiment *  </Label>
              <Select
                name="building_id"
                
                options = {optionBuilding}
                placeholder = "Select un batiment"
                onChange={handleSelectBuilding}
                defaultValue= { isEdit ? String(form.building_id)  : ""}
              />
              {fieldErrors.building_id && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.building_id}
                </small>
              )}
            </div>


  


            <div className="col-span-12 md:col-span-6">
              <Label htmlFor="msg">Constact  * </Label>
              <TextArea
                name="constact"
                placeholder = "constact"
                value={form.constat}
                onChange={(value) => setForm({ ...form, constat: value })}
                rows={3}
              />
              {fieldErrors.constact && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.constact}
                </small>
              )}
            </div>

            <div className="col-span-12 md:col-span-6">
              <Label htmlFor="msg">Maladies suspectées  * </Label>
              <TextArea
                name="maladie_suspectee"
                placeholder = "Maladie suspectée"
                value={form.maladie_suspectee}
                onChange={(value) => setForm({ ...form, maladie_suspectee: value })}
                rows={3}
              />
              {fieldErrors.maladie_suspectee && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.maladie_suspectee}
                </small>
              )}
            </div>

            
            <div className="col-span-12 md:col-span-4">
              <Label htmlFor="">Nbre de sujet affectés *</Label>
              <Input
                name="nombre_affecte"
                placeholder="0"
                value={form.nombre_affecte}
                onChange={(e) => setForm({ ...form, nombre_affecte: e.target.value })}
              />
              {fieldErrors.activite && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.nombre_affecte}
                </small>
              )}
            </div>

            <div className="col-span-12 md:col-span-4">
              <Label htmlFor="">Nbre d'oeufs récoltés *</Label>
              <Input
                name="nombre_oeuf_recolte"
                placeholder="0"
                value={form.nombre_oeuf_recolte}
                onChange={(e) => setForm({ ...form, nombre_oeuf_recolte: e.target.value })}
              />
              {fieldErrors.nombre_oeuf_recolte && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.nombre_oeuf_recolte}
                </small>
              )}
            </div>

            <div className="col-span-12 md:col-span-4">
              <Label htmlFor=""> Date suivi *</Label>
              <Input
                type="date"
                name="date_suivi"
                placeholder=""
                value={form.date_suivi}
                onChange={(e) => setForm({ ...form, date_suivi: formatDateInput(e.target.value) })}
              />
              {fieldErrors.date_suivi && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.date_suivi}
                </small>
              )}
            </div>
            
         

            <div className="col-span-12 md:col-span-12">
              <Label htmlFor="msg">Action effectuée </Label>
              <TextArea
                name="action_effectuee"
                placeholder = "Action effectuée"
                value={form.action_effectuee}
                onChange={(value) => setForm({ ...form, action_effectuee: value })}
                rows={5}
              />
              {fieldErrors.action_effectuee && (
                <small className="mt-1 text-sm text-red-500">
                  {fieldErrors.action_effectuee}
                </small>
              )}
            </div>
 


          </div>
    
          <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 mt-4 text-white bg-blue-600 rounded hover:bg-blue-700"
            >
              {loading ? "En cours..." : isEdit ? "Mettre à jour" : "Créer"}
            </button>
        </form>        
      </ComponentCard>
      
    </DashLayout>
  );
}
     
 

