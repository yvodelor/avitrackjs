import { useEffect, useMemo, useState } from "react";
import DashLayout from "@/layouts/DashLayout";
import { socket } from "@/services/socket";
import axiosClient from "@/api/axiosClient";
import ReactECharts from "echarts-for-react";


//import React from 'react';
import { MetricGaugeCard } from '@/components/MetricGaugeCard';

import { type Building, buildingApi } from "@/api/building.api";
import { type Farm, farmApi } from "@/api/farm.api";
import { type Device, deviceApi } from "@/api/device.api";
import {type Souche,  soucheApi } from "@/api/souche.api";

import { type Vaccin, vaccinApi } from "@/api/vaccin.api";
import { type Vaccination, vaccinationApi } from "@/api/vaccination.api";
import { type Categorie, categorieApi } from "@/api/categorie.api";
import Select from "@/components/form/Select";
import Label from "@/components/form/Label";

import { dashboardCookie } from "@/utils/dashboardCookie";
import CalendrierVaccinal from "@/components/CalendrierVaccinal";

/*
|--------------------------------------------------------------------------
| Mesure retournée par le backend
|--------------------------------------------------------------------------
*/


interface Mesure {
  id: number;
  type_mesure_id: number;
  val: number | string;
  date: string;
  device_code: string;
  message?: string
}

/*
|--------------------------------------------------------------------------
| Structure utilisée pour le graphique
|--------------------------------------------------------------------------
*/

interface Measures {
  time: string;

  temperature?: number;
  temperatureDate?: string;

  humidity?: number;
  humidityDate?: string;

  ammoniac?: number;
  ammoniacDate?: string;

  poids?: number;
  poidsDate?: string;
}


export interface TypeAlert {
  id: number;
  code: string;
  couleur: string;
}

export interface Alert {
  id: number;
  type_mesure_id: string
  val_min: string;
  val_max: string;
  val_limit: string;
  age_min: string;
  age_max: string;
  source_id: string;
  categorie_id: string;
  message: string;
  message_warning: string;
  message_danger: string
}


/*
|--------------------------------------------------------------------------
| Donnée envoyée par Socket.IO
|--------------------------------------------------------------------------
|
| Le backend doit maintenant envoyer une mesure sous cette forme :
|
| {
|   id: 10,
|   type_mesure_id: 1,
|   val: 28.5,
|   date: "...",
|   device_code: "DEV001"
| }
|
*/

interface SensorData {
  id?: number;
  type_mesure_id: number;
  val: number | string;
  date: string;
  device_code: string;
}

interface AlertResult {
  type_mesure_id: number;
  valeur: number;
  niveau: "normal" | "warning" | "danger";
  message?: string;
  alert?: Alert;
}


/*
|--------------------------------------------------------------------------
| Correspondance type_mesure_id
|--------------------------------------------------------------------------
|
| À adapter si tes IDs sont différents dans ta table type_mesure.
|
*/



export default function Dashboard() {
  /*
  |--------------------------------------------------------------------------
  | Sélections
  |--------------------------------------------------------------------------
  */

  const [selectedFarm, setSelectedFarm] = useState<string>("");
  const [selectedBuilding, setSelectedBuilding] = useState<string>("");
  const [selectedDevice, setSelectedDevice] = useState<string>("");

  /*
  |--------------------------------------------------------------------------
  | Données
  |--------------------------------------------------------------------------
  */

  const [buildings, setBuildings] = useState<Building[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [age, setAge] = useState<String>('');
  const [souche, setSouche] = useState<Souche>();
  const [vaccins, setVaccin] = useState<Vaccin[]>([]);
  const [vaccinations, setVaccination] = useState<Vaccination[]>([]);
  const [building, setBuilding] = useState<Building>();
  const [categorie, setCategorie] = useState<Categorie>();


  /*
  |--------------------------------------------------------------------------
  | Historique
  |--------------------------------------------------------------------------
  */

  const [history, setHistory] = useState<Measures[]>([]);

  /*
  |--------------------------------------------------------------------------
  | Valeurs actuelles
  |--------------------------------------------------------------------------
  */

  const [temperature, setTemperature] = useState<number>();
  const [humidity, setHumidity] = useState<number>();
  const [ammoniac, setAmmoniac] = useState<number>();
  const [poids, setPoids] = useState<number>();
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState<AlertResult[]>([]);

  const [temperatureDate, setTemperatureDate] = useState<string>();
  const [humidityDate, setHumidityDate] = useState<string>();
  const [ammoniacDate, setAmmoniacDate] = useState<string>();
  const [poidsDate, setPoidsDate] = useState<string>();
  /*
  |--------------------------------------------------------------------------
  | Chargement des fermes
  |--------------------------------------------------------------------------
  */


  const TYPE_MESURE = {
  TEMPERATURE: 1,
  HUMIDITE: 2,
  
  AMMONIAC: 3,
  POIDS: 4,
};

  // Alertes correspondant aux différentes mesures
  const temperatureAlert = alerts.find(
    a => a.type_mesure_id === TYPE_MESURE.TEMPERATURE
  );

  const humidityAlert = alerts.find(
    a => a.type_mesure_id === TYPE_MESURE.HUMIDITE
  );

  const poidsAlert = alerts.find(
    a => a.type_mesure_id === TYPE_MESURE.POIDS
  );

  const ammoniacAlert = alerts.find(
    a => a.type_mesure_id === TYPE_MESURE.AMMONIAC
  );

  const loadCalendrierData = async (batiment: Building) => {
    setBuilding(batiment);

    // 1. Calculer l'âge du bâtiment
    if (batiment.date_initial) {
      const debut = new Date(batiment.date_initial);
      const maintenant = new Date();

      debut.setHours(0, 0, 0, 0);
      maintenant.setHours(0, 0, 0, 0);

      const ageJours = Math.floor(
        (maintenant.getTime() - debut.getTime()) /
          (1000 * 60 * 60 * 24)
      );

      setAge(ageJours >= 0 ? String(ageJours) : "");
    } else {
      setAge("");
    }

    // Réinitialiser les anciennes données
    setSouche(undefined);
    setCategorie(undefined);
    setVaccin([]);
    setVaccination([]);

    try {
      // 2. Charger les vaccinations réalisées du bâtiment
      const vaccinationsData = await vaccinationApi.getByField(
        "building_id",
        Number(batiment.id)
      );

      setVaccination(vaccinationsData ?? []);

      // 3. Charger la souche du bâtiment
      if (!batiment.souche_id) return;

      const soucheData = await soucheApi.getById(
        batiment.souche_id
      );

      if (!soucheData) return;

      setSouche(soucheData);

      // 4. Charger la catégorie de la souche
      if (!soucheData.categorie_id) return;

      const categorieData = await categorieApi.getById(
        soucheData.categorie_id
      );

      setCategorie(categorieData ?? undefined);

      // 5. Charger le programme vaccinal de cette catégorie
      const vaccinsData = await vaccinApi.getByField(
        "categorie_id",
        Number(soucheData.categorie_id)
      );

      setVaccin(vaccinsData ?? []);
    } catch (error) {
      console.error(
        "Erreur de chargement du calendrier vaccinal :",
        error
      );
    }
  };

  useEffect(() => {
    let cancelled = false;

    const restoreDashboard = async () => {
      try {
        // 1. Charger les fermes
        const farmsData = await farmApi.getAll();

        if (cancelled) return;

        setFarms(farmsData ?? []);

        const saved = dashboardCookie.get();

        if (!saved?.farmId) return;

        // Vérifier que la ferme existe toujours
        const farmExists = farmsData?.some(
          (farm) => String(farm.id) === saved.farmId
        );

        if (!farmExists) {
          dashboardCookie.clear();
          return;
        }

        setSelectedFarm(saved.farmId);

        // Pas de bâtiment enregistré
        if (!saved.buildingId) return;

        // 2. Charger les bâtiments de la ferme
        const buildingsData = await buildingApi.getByField(
          "farm_id",
          saved.farmId
        );

        if (cancelled) return;

        setBuildings(buildingsData ?? []);

        const building = buildingsData?.find(
          (item) => String(item.id) === saved.buildingId
        );

        if (!building) {
          dashboardCookie.save({
            farmId: saved.farmId,
            buildingId: "",
            deviceCode: "",
          });
          return;
        }

        setSelectedBuilding(saved.buildingId);

        // 3. Restaurer l'âge et la souche du bâtiment
        if (building.date_initial) {
          const debut = new Date(building.date_initial);
          const maintenant = new Date();

          debut.setHours(0, 0, 0, 0);
          maintenant.setHours(0, 0, 0, 0);

          const ageJours = Math.floor(
            (maintenant.getTime() - debut.getTime()) /
              (1000 * 60 * 60 * 24)
          );

          setAge(ageJours >= 0 ? String(ageJours) : "");
        } else {
          setAge("");
        }




        // Charger toutes les données du calendrier
        await loadCalendrierData(building);

        if (building.souche_id) {
          const soucheData = await soucheApi.getById(
            building.souche_id
          );

          if (cancelled) return;

          setSouche(soucheData ?? undefined);
        } else {
          setSouche(undefined);
        }

        // 4. Charger les devices du bâtiment
        const devicesData = await deviceApi.getByField(
          "building_id",
          saved.buildingId
        );

        if (cancelled) return;

        setDevices(devicesData ?? []);

        const deviceExists = devicesData?.some(
          (device) => String(device.code) === saved.deviceCode
        );

        if (!saved.deviceCode || !deviceExists) {
          if (saved.deviceCode) {
            dashboardCookie.save({
              farmId: saved.farmId,
              buildingId: saved.buildingId,
              deviceCode: "",
            });
          }
          return;
        }

        // 5. Restaurer le device
        setSelectedDevice(saved.deviceCode);
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Erreur de restauration du dashboard :",
            error
          );
        }
      }
    };

    void restoreDashboard();

    return () => {
      cancelled = true;
    };
  }, []);


  useEffect(() => {
  if (!selectedDevice) {
    setHistory([]);
    setTemperature(undefined);
    setHumidity(undefined);
    setAmmoniac(undefined);
    setPoids(undefined);
    setAlerts([]);
    return;
  }

  void loadHistory();
}, [selectedDevice]);
  /*
  |--------------------------------------------------------------------------
  | Options Select
  |--------------------------------------------------------------------------
  */

  const optionFarm = useMemo(
    () =>
      farms.map((farm) => ({
        value: String(farm.id),
        label: farm.name,
      })),
    [farms]
  );

  const optionBuilding = useMemo(
    () =>
      buildings.map((building) => ({
        value: String(building.id),
        label: building.name,
      })),
    [buildings]
  );

  /*
   * IMPORTANT :
   *
   * mesure.device_code contient le code du device.
   *
   * Donc on utilise device.code comme value.
   */

  const optionDevice = useMemo(
    () =>
      devices.map((device) => ({
        value: String(device.code),
        label: device.code,
      })),
    [devices]
  );

  /*
  |--------------------------------------------------------------------------
  | Changement de ferme
  |--------------------------------------------------------------------------
  */

  const changeFarm = async (value: string) => {
    console.log("Selected farm:", value);

    setSelectedFarm(value);

    dashboardCookie.save({
      farmId: value,
      buildingId: "",
      deviceCode: "",
    });

    /*
     * Reset bâtiment + device
     */

    setSelectedBuilding("");
    setSelectedDevice("");

    setBuildings([]);
    setDevices([]);
    setHistory([]);

    setTemperature(undefined);
    setHumidity(undefined);
    setAmmoniac(undefined);
    setPoids(undefined);

    if (!value) {
      return;
    }

    try {
      const data = await buildingApi.getByField(
        "farm_id",
        value
      );

      if (data) {
        setBuildings(data);
      }
    } catch (error) {
      console.error(
        "Erreur chargement bâtiments :",
        error
      );
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Changement de bâtiment
  |--------------------------------------------------------------------------
  */

const changeBuilding = async (value: string) => {
  setSelectedBuilding(value);

  dashboardCookie.save({
    farmId: selectedFarm,
    buildingId: value,
    deviceCode: "",
  });

  setSelectedDevice("");
  setDevices([]);
  setHistory([]);

  setTemperature(undefined);
  setHumidity(undefined);
  setAmmoniac(undefined);
  setPoids(undefined);
  setAlerts([]);

  if (!value) {
    setBuilding(undefined);
    setSouche(undefined);
    setCategorie(undefined);
    setVaccin([]);
    setVaccination([]);
    setAge("");
    return;
  }

  const batiment = buildings.find(
    (item) => String(item.id) === value
  );

  if (!batiment) return;

  // Charger toutes les données du calendrier
  await loadCalendrierData(batiment);

  // Charger les appareils du bâtiment
  try {
    const devicesData = await deviceApi.getByField(
      "building_id",
      value
    );

    setDevices(devicesData ?? []);
  } catch (error) {
    console.error("Erreur chargement devices :", error);
  }
};
  /*
  |--------------------------------------------------------------------------
  | Changement de device
  |--------------------------------------------------------------------------
  */

  const changeDevice = (value: string) => {
    console.log(  "Selected device:", value  );

    setSelectedDevice(value);

    dashboardCookie.save({
      farmId: selectedFarm,
      buildingId: selectedBuilding,
      deviceCode: value,
    });

    /*
     * Reset anciennes valeurs
     */

    setTemperature(undefined);
    setHumidity(undefined);
    setAmmoniac(undefined);
    setPoids(undefined);

    setHistory([]);

  
  };

  
  /*
  |--------------------------------------------------------------------------
  | Transformer les mesures
  |--------------------------------------------------------------------------
  |
  | API :
  |
  | [
  |   {
  |     type_mesure_id: 1,
  |     val: 28.5,
  |     date: "..."
  |   },
  |   {
  |     type_mesure_id: 2,
  |     val: 65,
  |     date: "..."
  |   }
  | ]
  |
  | devient :
  |
  | [
  |   {
  |     time: "...",
  |     temperature: 28.5,
  |     humidity: 65
  |   }
  | ]
  |
  */

  const transformMesures = (
    mesures: Mesure[]
  ): Measures[] => {
    const grouped = new Map<string, Measures>();

    mesures.forEach((mesure) => {

      const date = new Date(mesure.date);
      date.setMilliseconds(0);
      date.setSeconds(0);

      const time = date.toISOString();

      if (!grouped.has(time)) {
        grouped.set(time, { time });
      }

      const current = grouped.get(time)!;
      const value = Number(mesure.val);

      switch (mesure.type_mesure_id) {

        case TYPE_MESURE.TEMPERATURE:
          current.temperature = value;
          current.temperatureDate = mesure.date;
          break;

        case TYPE_MESURE.HUMIDITE:
          current.humidity = value;
          current.humidityDate = mesure.date;
          break;

        case TYPE_MESURE.AMMONIAC:
          current.ammoniac = value;
          current.ammoniacDate = mesure.date;
          break;

        case TYPE_MESURE.POIDS:
          current.poids = value;
          current.poidsDate = mesure.date;
          break;

        default:
          console.warn(
            "Type de mesure inconnu :",
            mesure.type_mesure_id
          );
      }
    });

    return Array.from(grouped.values()).sort(
      (a, b) =>
        new Date(a.time).getTime() -
        new Date(b.time).getTime()
    );
  };



  const loadAlerts = async (last: Measures) => {
    try {
      const mesures = [
        {
          type_mesure_id: TYPE_MESURE.TEMPERATURE,
          valeur: last.temperature,
          age: Number(age),
          categorie_id: souche?.categorie_id,
          souche_id: souche?.id,
        },
        {
          type_mesure_id: TYPE_MESURE.HUMIDITE,
          valeur: last.humidity,
          age: Number(age),
          categorie_id: souche?.categorie_id,
          souche_id: souche?.id,
        },
        {
          type_mesure_id: TYPE_MESURE.POIDS,
          valeur: last.poids,
          age: Number(age),
          categorie_id: souche?.categorie_id,
          souche_id: souche?.id,
        },
        {
          type_mesure_id: TYPE_MESURE.AMMONIAC,
          valeur: last.ammoniac,
          age: Number(age),
          categorie_id: souche?.categorie_id,
          souche_id: souche?.id,
        },
      ].filter(
        (m) =>
          m.valeur !== undefined &&
          m.valeur !== null
      );

      if (!mesures.length) {
        setAlerts([]);
        return;
      }

      const res = await axiosClient.post<AlertResult[]>(
        "/alert/messages",
        { mesures }
      );

      console.log("Résultat alertes :", res.data);
      setAlerts(res.data);

      

    } catch (error) {
      console.error(
        "Erreur chargement alertes :",
        error
      );

      setAlerts([]);
    }
  };


  /*
  |--------------------------------------------------------------------------
  | Charger historique du device
  |--------------------------------------------------------------------------
  */



const loadHistory = async () => {
  if (!selectedDevice) return;

  setLoading(true);

  try {
    const res = await axiosClient.get<Mesure[]>(
      `/mesures/device/${selectedDevice}`
    );

    const mesures = res.data ?? [];

    const formatted = transformMesures(mesures);

    setHistory(formatted);

    // Rechercher la dernière mesure de chaque capteur indépendamment
    const getLastMeasurement = (
      field: keyof Measures
    ): Measures | undefined => {
      return [...formatted]
        .reverse()
        .find((item) => item[field] !== undefined);
    };

    const lastTemperature = getLastMeasurement("temperature");
    const lastHumidity = getLastMeasurement("humidity");
    const lastAmmoniac = getLastMeasurement("ammoniac");
    const lastPoids = getLastMeasurement("poids");

    // Valeurs actuelles
    setTemperature(lastTemperature?.temperature);
    setHumidity(lastHumidity?.humidity);
    setAmmoniac(lastAmmoniac?.ammoniac);
    setPoids(lastPoids?.poids);

    // Dates individuelles
    setTemperatureDate(lastTemperature?.temperatureDate);
    setHumidityDate(lastHumidity?.humidityDate);
    setAmmoniacDate(lastAmmoniac?.ammoniacDate);
    setPoidsDate(lastPoids?.poidsDate);

    // Préparer les dernières valeurs pour les alertes
    const lastMeasures: Measures = {
      time: new Date().toISOString(),
      temperature: lastTemperature?.temperature,
      humidity: lastHumidity?.humidity,
      ammoniac: lastAmmoniac?.ammoniac,
      poids: lastPoids?.poids,
    };

    await loadAlerts(lastMeasures);

  } catch (error) {
    console.error(
      "Erreur chargement mesures :",
      error
    );
  } finally {
    setLoading(false);
  }
};



  /*
  |--------------------------------------------------------------------------
  | Rejoindre le device
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!selectedDevice) {
      return;
    }

    console.log(  "Join device:",  selectedDevice  );

    socket.emit(  "join-device", selectedDevice  );

    return () => {
      socket.emit( "leave-device",  selectedDevice  );
    };

  }, [selectedDevice]);

  /*
  |--------------------------------------------------------------------------
  | Temps réel
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const handleSensorData = (
      data: SensorData
    ) => {
      console.log( "Sensor data:",  data  );

      /*
       * Vérifier le device
       */

      if (
        String(data.device_code) !==  String(selectedDevice)
      ) {
        return;
      }

      const value =  Number(data.val);

      /*
       * Mise à jour de la valeur actuelle
       */

      switch (
        data.type_mesure_id
      ) {
        case TYPE_MESURE.TEMPERATURE:
          setTemperature(value);
          break;

        case TYPE_MESURE.HUMIDITE:
          setHumidity(value);
          break;

        case TYPE_MESURE.AMMONIAC:
          setAmmoniac(value);
          break;

        case TYPE_MESURE.POIDS:
          setPoids(value);
          break;

        default:
          return;
      }

      /*
       * Mise à jour de l'historique
       */

      setHistory((prev) => {
        const date = new Date(data.date);
        date.setMilliseconds(0);
        const time = date.toISOString();

        /*
         * Chercher un point existant
         * à cette date.
         */

        const existingIndex =
          prev.findIndex(
            (item) =>
              item.time === time
          );

        /*
         * Si le point existe déjà,
         * on le complète.
         */

        if (existingIndex !== -1) {
          const updated = [
            ...prev,
          ];

          const current = {
            ...updated[
              existingIndex
            ],
          };

          switch (
            data.type_mesure_id
          ) {
            case TYPE_MESURE.TEMPERATURE:
              current.temperature = value;
              break;

            case TYPE_MESURE.HUMIDITE:
              current.humidity =  value;
              break;

            case TYPE_MESURE.AMMONIAC:
              current.ammoniac =  value;
              break;

            case TYPE_MESURE.POIDS:
              current.poids =  value;
              break;
          }

          updated[
            existingIndex
          ] = current;

          return updated;
        }

        /*
         * Sinon créer un nouveau point
         */

        const newPoint: Measures = {
          time,
        };

        switch (
          data.type_mesure_id
        ) {
          case TYPE_MESURE.TEMPERATURE:
            newPoint.temperature =
              value;
            break;

          case TYPE_MESURE.HUMIDITE:
            newPoint.humidity = value;
            break;

          case TYPE_MESURE.AMMONIAC:
            newPoint.ammoniac = value;
            break;

          case TYPE_MESURE.POIDS:
            newPoint.poids = value;
            break;
        }

        /*
         * Garder maximum 50 points
         */

        return [
          ...prev.slice(-49),
          newPoint,
        ];
      });
    };

    socket.on(
      "sensor-data",
      handleSensorData
    );

    return () => {
      socket.off(
        "sensor-data",
        handleSensorData
      );
    };

  }, [selectedDevice]);

  /*
  |--------------------------------------------------------------------------
  | Graphique ECharts
  |--------------------------------------------------------------------------
  */

  const chartOption = {
    tooltip: {
      trigger: "axis",
    },

    legend: {
      data: [
        "Température",
        "Humidité",
        "Ammoniac",
        "Poids",
      ],
    },

    xAxis: {
      type: "category",

      data: history.map(
        (m) =>
          new Date(
            m.time
          ).toLocaleTimeString()
      ),
    },

    yAxis: [
      {
        type: "value",
        name: "Température / Humidité",
      },

      {
        type: "value",
        name: "Ammoniac / Poids",
      },
    ],

    series: [
      {
        name: "Température",
        type: "line",
        smooth: true,

        data: history.map(
          (m) =>
            m.temperature ??
            null
        ),
      },

      {
        name: "Humidité",
        type: "line",
        smooth: true,

        data: history.map(
          (m) =>
            m.humidity ??
            null
        ),
      },

      {
        name: "Ammoniac",
        type: "line",
        smooth: true,

        yAxisIndex: 1,

        data: history.map(
          (m) =>
            m.ammoniac ??
            null
        ),
      },

      {
        name: "Poids",
        type: "line",
        smooth: true,

        yAxisIndex: 1,

        data: history.map(
          (m) =>
            m.poids ??
            null
        ),
      },
    ],
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */




  return (
    <DashLayout>

      <div className="p-6 bg-gray-100 min-h-screen">

        {/* ==================================================
            TITRE
        ================================================== */}
        <div className="flex justify-between items-center mb-4">

          <h1 className="text-3xl font-bold mb-6">
            Avitrack Dashboard
          </h1>

        </div>
        

        {/* ==================================================
            FILTRES
        ================================================== */}

        <div className="bg-white rounded-xl shadow p-5 mb-6">

          <div className="grid grid-cols-12 gap-4">

            {/* Ferme */}

            <div className="col-span-12 md:col-span-3">

              <Label htmlFor="farm_id">
                Ferme
              </Label>

              <Select
                name="farm_id"
                options={optionFarm}
                placeholder="Sélectionner une ferme"
                onChange={changeFarm}
                defaultValue={  selectedFarm  }
              />

            </div>

            {/* Bâtiment */}

            <div className="col-span-12 md:col-span-3">

              <Label htmlFor= "building_id"> Bâtiment </Label>

              <Select
                name="building_id"
                options={
                  optionBuilding
                }
                placeholder="Sélectionner un bâtiment"
                onChange={
                  changeBuilding
                }
                defaultValue={
                  selectedBuilding
                }
              />

            </div>

            {/* Device */}

            <div className="col-span-12 md:col-span-3">

              <Label htmlFor="device_id"> Device </Label>

              <Select
                name="device_id"
                options={ optionDevice }
                placeholder="Sélectionner un device"
                onChange={ changeDevice  }
                defaultValue={ selectedDevice  }
              />

            </div>

            <div className="col-span-12 md:col-span-3  flex justify-end pt-5">
              <button
                type="button"
                onClick={loadHistory}
                disabled={!selectedDevice || loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg
                          hover:bg-blue-700 disabled:bg-gray-400
                          disabled:cursor-not-allowed"
              >
                {loading ? "Actualisation..." : "Actualiser"}
              </button>
            </div>
          </div>

        </div>

        {/* ==================================================
            VALEURS ACTUELLES
        ================================================== */}

        <div className="grid md:grid-cols-4 gap-5 mb-6">

          {/* Température */}

          <div className="bg-white p-5 rounded-xl shadow">

            <p className="text-gray-500">
              Température
            </p>

            <h2 className="text-3xl font-bold">
              {temperature ??
                "--"}{" "}
              °C
            </h2>
            <span className="text-sm text-gray-500">
              {temperatureDate
                ? `${new Date(temperatureDate).toLocaleString("fr-FR")}`
                : "Aucun enregistrement"}
            </span>
          </div>

          {/* Humidité */}

          <div className="bg-white p-5 rounded-xl shadow">

            <p className="text-gray-500">
              Humidité
            </p>

            <h2 className="text-3xl font-bold">
              {humidity ??
                "--"}{" "}
              %
            </h2>
            <span className="text-sm text-gray-500">
              {humidityDate
                ? `${new Date(humidityDate).toLocaleString("fr-FR")}`
                : "Aucun enregistrement"}
            </span>
          </div>

          {/* Ammoniac */}

          <div className="bg-white p-5 rounded-xl shadow">

            <p className="text-gray-500">
              Ammoniac
            </p>

            <h2 className="text-3xl font-bold">
              {ammoniac ??
                "--"}{" "}
              ppm
            </h2>
            <span className="text-sm text-gray-500">
              {ammoniacDate
                ? `Dernière mesure : ${new Date(ammoniacDate).toLocaleString("fr-FR")}`
                : "Aucun enregistrement"}
            </span>
          </div>

          {/* Poids */}

          <div className="bg-white p-5 rounded-xl shadow">

            <p className="text-gray-500">
              Poids
            </p>

            <h2 className="text-3xl font-bold">
              {poids ??
                "--"}{" "}
              kg
            </h2>
            <span className="text-sm text-gray-500">
              {poidsDate
                ? `Dernière mesure : ${new Date(poidsDate).toLocaleString("fr-FR")}`
                : "Aucun enregistrement"}
            </span>
          </div>

        </div>



        {/* ==================================================
            Graphique en fonction de typeMesures
        ================================================== */}
        <div className="min-h-screen bg-gray-50 p-4 mb-4">
          <div className="w-full flex flex-col flex-row items-center justify-around gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm w-full mx-auto">
            {/* Souche */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-center sm:justify-start">
              <div className="p-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg font-medium text-xs">
                Souche
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Type</span>
                <strong className="text-base font-semibold text-gray-800 dark:text-gray-100 uppercase tracking-wide">
                  {souche?.name}
                </strong>
              </div>
            </div>

            {/* Séparateur vertical (masqué sur mobile) */}
            <div className="hidden sm:block w-px h-8 bg-gray-200 dark:bg-gray-700" />

            {/* Âge */}
            <div className="w-full flex items-center gap-3 w-full sm:w-auto justify-center sm:justify-start">
              <div className="p-2.5 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg font-medium text-xs">
                Âge
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Durée</span>
                <div className="flex items-baseline gap-1">
                  <strong className="text-lg font-bold text-gray-800 dark:text-gray-100">
                    {age}
                  </strong>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    jours
                  </span>
                </div>
              </div>
            </div>
          </div>
          

            <div className ="grid grid-cols-1 md:grid-cols-2">
           
              <MetricGaugeCard
                title="Température"
                metricType="temperature"
                current={temperature ?? 0}
                min={Number(temperatureAlert?.alert?.val_min)}
                max={Number(temperatureAlert?.alert?.val_max)}
                gaugeMin={0}
                gaugeMax={50}
                unit="°C"
                message={temperatureAlert?.message}
              />
          

           
              <MetricGaugeCard
                title="Humidité"
                metricType="humidity"
                current={humidity ?? 0}
                min={Number(humidityAlert?.alert?.val_min)}
                max={Number(humidityAlert?.alert?.val_max)}
                gaugeMin={0}
                gaugeMax={100}
                unit="%"
                message={humidityAlert?.message}
              />
            

            
              <MetricGaugeCard
                title="Poids Moyen"
                metricType="weight"
                current={poids ?? 0}
                min={Number(poidsAlert?.alert?.val_min)}
                max={Number(poidsAlert?.alert?.val_max)}
                gaugeMin={0}
                gaugeMax={5}
                unit="kg"
                message={poidsAlert?.message}
              />
          

            <MetricGaugeCard
              title="Ammoniac"
              metricType="ammonia"
              current={ammoniac ?? 0}
              min={Number(ammoniacAlert?.alert?.val_min)}
              max={Number(ammoniacAlert?.alert?.val_max)}
              gaugeMin={0}
              gaugeMax={100}
              unit="ppm"
              message={ammoniacAlert?.message}
            />

          </div>

        </div>



        <div className = "mb-4">
          <CalendrierVaccinal
            programmeVaccins={vaccins}
            vaccinationsRealisees={vaccinations}
            dateInitial={building?.date_initial ?? ""}
            nomBatiment={building?.name ?? ""}
            nomCategorie={categorie?.name ?? ""}
            nomSouche={souche?.name}
          />
        </div>

   


        {/* ==================================================
            HISTORIQUE
        ================================================== */}

        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              Historique des indicateurs
            </h2>
          </div>

          <div className="flex justify-between items-center mb-4">
            {loading && (
              <span className="text-gray-500">
                Chargement...
              </span>
            )}

          </div>

          {!selectedDevice ? (

            <div className="text-gray-500 py-10 text-center">
              Sélectionnez un device
              pour afficher les mesures.
            </div>

          ) : history.length === 0 ? (

            <div className="text-gray-500 py-10 text-center">
              Aucune mesure disponible.
            </div>

          ) : (

            <ReactECharts
              option={chartOption}
              style={{
                height: 400,
                width: "100%",
              }}
            />

          )}

        </div>

      </div>

    </DashLayout>
  );
}
