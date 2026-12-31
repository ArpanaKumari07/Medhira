import React, { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Spinner from "../../components/common/Spinner";
import Button from "../../components/common/Button";
import PlannerCard from "../../components/studyPlanner/PlannerCard";
import UploadSyllabusModal from "../../components/studyPlanner/UploadSyllabusModal";
import studyPlannerService from "../../services/studyPlannerService";
import toast from "react-hot-toast";

const StudyPlannerPage = () => {
  const [planners, setPlanners] = useState([]);
  const [detectedDocs, setDetectedDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  
  const fetchData = async () => {
    try {
      const [plannersRes, detectRes] = await Promise.all([
        studyPlannerService.getPlanners(),
        studyPlannerService.detectSyllabusDocs(),
      ]);
      setPlanners(plannersRes.data);
      setDetectedDocs(detectRes.data);
    } catch (error) {
      toast.error(error.message || "Failed to load study planners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let interval;
    if (planners.some(p => p.status === "generating")) {
      interval = setInterval(() => {
        fetchData();
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [planners]);

  const handleGenerateFromDoc = async (documentId) => {
    try {
      const res = await studyPlannerService.generatePlanner(documentId);
      toast.success(res.message || "Generation started");
      fetchData(); // Immediately refresh to show "Generating..." state
    } catch (error) {
      toast.error(error.message || "Failed to generate planner");
    }
  };

  // Modal upload handles everything internally now.
  const handleGenerated = () => {
    fetchData();
  };

  if (loading && planners.length === 0) return <Spinner />;

  // Create unified items array
  const unifiedItems = [
    // 1. Un-generated detected syllabus documents
    ...detectedDocs
      .filter((doc) => !doc.hasPlannerGenerated)
      .map((doc) => ({ ...doc, type: "document" })),
    // 2. Already generated or generating planners
    ...planners.map((p) => ({ ...p, type: "planner" }))
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader 
        title="Study Planner"
        subtitle="Turn a syllabus into a week-by-week plan"
        icon="planner"
      >
        <Button onClick={() => setIsUploadModalOpen(true)}>
          <Plus className="w-4 h-4" /> Upload Syllabus
        </Button>
      </PageHeader>

      <div>
        {unifiedItems.length === 0 ? (
          <EmptyState
            icon="planner"
            title="No study plans yet"
            description="Upload a course syllabus or outline as a PDF to get your first weekly plan."
            buttonText="Create First Planner"
            onActionClick={() => setIsUploadModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {unifiedItems.map((item) => (
              <PlannerCard 
                key={item._id} 
                item={item} 
                onGenerate={handleGenerateFromDoc} 
              />
            ))}
          </div>
        )}
      </div>

      <UploadSyllabusModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)}
        onGenerated={handleGenerated}
      />
    </div>
  );
};

export default StudyPlannerPage;
