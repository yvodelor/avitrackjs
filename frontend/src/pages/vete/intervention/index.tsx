import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {type  Intervention, interventionApi } from "@/api/intervention.api";
import {type  Building, buildingApi } from "@/api/building.api";
import {type  Farm, farmApi } from "@/api/farm.api";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

import DashLayout from "@/layouts/DashLayout";

import { DynamicTable} from "@/components/tables/DynamicTable";
import type{ Column } from "@/components/tables/DynamicTable";
import  Button  from "@/components/button/Button";
import ComponentCard from "@/components/common/ComponentCard";

import {Edit,  BookOpen} from 'lucide-react'

import { formatDate } from '@/utils/date'

const InterventionPage = () => {
  const [elts, setElts] = useState<Intervention[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [buildings, setBuildings] = useState<Building[]>([]);

  const [farms, setFarms] = useState<Farm[]>([]);

    // 
  useEffect(() => {
    farmApi.getAll().then(data => {
      if(data !== null) setFarms( data)
    })  
  }, []);

  // 
  useEffect(() => {
    buildingApi.getAll().then(data => {
      if(data !== null) setBuildings( data)
    })  
  }, []);

  const  EltCols:  Column<Intervention>[] = [
  
    {
      key: 'date_intervention',
      header: "Date de visite",
      sortable: true,
      render:(_value) => {
        return formatDate(_value)
      }
    },

    {
      key: 'farm_id',
      header: 'Ferme',
      sortable: true,
      
      render:(_value, _row) => {
        const  ferme = farms.find( b => b.id == _value) 
        return ferme?.name || '-'
      }
      
    },


    {
      key: 'building_id',
      header: 'Bâtiment',
      sortable: true, 
      render:(_value, row) => {
        if (!row.building_id) return "-";
        const  building = buildings.find( b => b.id == _value) 
      
        return building?.name || '-'
      } 
      
    },

    {
      key: 'symptomes',
      header: 'Symptômes',
      sortable: true,   
    },

    {
      key: 'diagnostic',
      header: 'Diagnostic',
      sortable: true,   
    },

 
  
  ];

  /* =========================
     FETCH DATA
  ========================= */
  useEffect(() => {
    const load= async () => {
      try {
        const res = await interventionApi.getAll();

        console.log("RESPONSE Vaccinations:", res);
        const data = res;

        setElts(data);
      } catch (err) {
        console.error("FETCH ERROR:", err);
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
        title="Interventions"
        description="Interventions"
      />
      <PageBreadcrumb pageTitle="Interventions" />

      <ComponentCard  
        title="Interventions"
        desc = "Ajouter une intervention"
      >
        <div>
          <DynamicTable 
            data={elts} 
            columns={ EltCols }
            linkButton="/intervention"
            actions={(elt) => (
              
              <div className="flex gap-1 justify-end">
                <Button  size="sm" variant="primary" className="bg-green-600 px-0 py-0">
                  <Link to = {`/intervention/${elt.id}`}><Edit  size="15"/></Link>
                </Button> 
                
                <Button  size ="sm" variant="primary"  className="bg-blue-600 px-2">
                  <Link to = {`/intervention/${elt.id}`}><BookOpen  size="15"/></Link>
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

export default InterventionPage;