// src/pages/business/index.tsx

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {type  Farm, farmApi } from "@/api/farm.api";
import {type  Building, buildingApi } from "@/api/building.api";
import {type  Effectif, effectifApi } from "@/api/effectif.api";

import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

import DashLayout from "@/layouts/DashLayout";
import { DynamicTable} from "@/components/tables/DynamicTable";
import type{ Column } from "@/components/tables/DynamicTable";
import  Button  from "@/components/button/Button";
import ComponentCard from "@/components/common/ComponentCard";

import {Edit,  BookOpen} from 'lucide-react'




const BuildingPage = () => {

  const [elts, setElts] = useState<Effectif[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [farms, setFarms] = useState<Farm[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);


  
  // 
  useEffect(() => {
    farmApi.getAll().then(data => {
      if(data !== null) setFarms( data)
    })  
  }, []);

    useEffect(() => {
    buildingApi.getAll().then(data => {
      if(data !== null) setBuildings( data)
    })  
  }, []);

  


const  EltCols:  Column<Effectif>[] = [
 
  {
    key: 'type_mouvement',
    header: 'Date',
    sortable: true,
  },
  {
    key: 'date_mouvement',
    header: 'Mouvement',
    sortable: true,
  },

  {
    key: 'building_id',
    header: 'Ferme',
    sortable: true,
    

    render:(_value) => {
      if (!_value) return "-";

      const  batiment = buildings.find( b => b.id == _value) 
      if (!batiment) return "-";
      const  ferme = farms.find( b => b.id == batiment.farm_id) 
     
      return ferme?.name || '-'
    }
      
  },

    {
    key: 'building_id',
    header: 'Batiment',
    sortable: true,
  

    render:(_value) => {
      if (_value) return "-";
      const  batiment = buildings.find( b => b.id == _value) 
      return batiment?.name || '-'
    }
  
  },

  {
    key: 'quantite',
    header: 'Quantité',
    sortable: true,
  
  },
 
];

  /* =========================
     FETCH DATA
  ========================= */
  useEffect(() => {
    const load= async () => {
      try {
        const res = await effectifApi.getAll();

        console.log("🔥 RESPONSE Building:", res);
        const data = res;

        setElts(data);
      } catch (err) {
        console.error("❌ FETCH ERROR:", err);
        setError("Erreur lors du chargement des données");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);


  /* =========================
     LOADING
  ========================= */
  if (loading) {
    return <p>⏳ Chargement...</p>;
  }

  /* =========================
     ERROR
  ========================= */
  if (error) {
    return <p style={{ color: "red" }}>{error}</p>;
  }


  /* =========================
     UI
  ========================= */
  return (
    <DashLayout>
      
      <PageMeta
        title="Effectif des sujets"
        description=""
      />
      <PageBreadcrumb pageTitle="Bâtiments" />

      <ComponentCard  
        title="Effectif des sujets"
        desc = "Mouvent entrée sortie"
      >
        <div>
 
          <DynamicTable 
            data={elts} 
            columns={ EltCols }
            linkButton="/effectif"
            actions={(elt) => (
              
              <div className="flex gap-1 justify-end">
                <Button  size="sm" variant="primary" className="bg-green-600 px-0 py-0">
                  <Link to = {`/effectif/${elt.id}`}><Edit  size="15"/></Link>
                </Button> 
                
                <Button  size ="sm" variant="primary"  className="bg-blue-600 px-2">
                  <Link to = {`/effectif/${elt.id}`}><BookOpen  size="15"/></Link>
                </Button>
              </div>
            )}
              
          >

          </DynamicTable>
        </div>
      </ComponentCard>
    </DashLayout>
  );
};

export default BuildingPage;