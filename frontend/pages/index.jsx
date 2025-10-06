import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { 
  Book, Calendar, List, Mail, Hash, CheckSquare, Settings, Layout, Plus, Trash2, Edit2, Zap, Paperclip, X, AlertTriangle, CheckCircle, GripVertical, Save, Loader, Database, Eye, Clock, Search, ChevronDown, Filter, GitBranch, Terminal, Code 
} from 'lucide-react';

// --- GLOBAL CONSTANTS ---
// Base URL for your Django REST Framework API
const DRF_API_BASE_URL = 'http://localhost:8001/api'; 
// Fixed slug for the main form definition (matching the Django lookup key)
const FORM_SLUG = 'dynamic-onboarding'; 
// Mock user ID for local development submissions
const MOCK_USER_ID = 'local-dev-user-001-A'; 

const fieldIconMap = {
  text: Book,
  email: Mail,
  number: Hash,
  date: Calendar,
  dropdown: List,
  checkbox: CheckSquare,
  file: Paperclip,
};

// --- HELPER FUNCTIONS ---

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(null, args);
    }, delay);
  };
};

const handleApiCall = async (url, method = 'GET', data = null) => {
    const headers = {
        'Content-Type': 'application/json',
    };

    const config = {
        method,
        headers,
    };

    if (data) {
        config.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(url, config);

        if (!response.ok) {
            // Attempt to parse error data, fall back to status text
            const errorText = await response.text();
            let errorDetail = `API call failed with status: ${response.status} (${response.statusText})`;
            
            try {
                const errorData = JSON.parse(errorText);
                errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
            } catch (e) {
                // If JSON parsing fails, use the raw text
                if (errorText.length > 0) {
                    errorDetail += ` - Response: ${errorText.substring(0, 150)}...`;
                }
            }

            throw new Error(errorDetail);
        }

        // Handle 204 No Content gracefully
        if (response.status === 204) return null;

        return await response.json();
    } catch (error) {
        console.error("API Call Error:", error);
        // Throw a network-friendly error if it's a fetch-related failure
        if (error.message.includes('Failed to fetch')) {
             throw new Error("Network Error: Could not connect to Django API. Is the server running?");
        }
        throw error;
    }
};

// --- REUSABLE COMPONENTS ---

/**
 * Global Notification/Toast Component
 */
const Notification = ({ message, type, onClose }) => {
  const Icon = type === 'success' ? CheckCircle : AlertTriangle;
  const color = type === 'success' ? 'bg-green-100 border-green-400 text-green-700' : 'bg-red-100 border-red-400 text-red-700';

  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!message) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 p-4 border rounded-lg shadow-xl ${color} flex items-center max-w-sm`}>
      <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
      <span className="text-sm font-medium flex-grow">{message}</span>
      <button onClick={onClose} className="ml-4 p-1 hover:opacity-75 transition duration-150">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};


// --- ADMIN COMPONENTS ---

/**
 * Used within AdminDesigner to modify properties of a single field.
 */
const FieldSettings = ({ field, index, setSchema }) => {
  const handleUpdate = (key, value) => {
    setSchema(prevSchema => {
      const newSchema = [...prevSchema];
      newSchema[index] = { ...newSchema[index], [key]: value };
      if (key === 'label') {
        newSchema[index].name = slugify(value);
      }
      return newSchema;
    });
  };

  const Icon = fieldIconMap[field.type] || Book;
  
  // Custom logic for dropdown options
  const handleOptionsUpdate = (e) => {
    const optionsText = e.target.value;
    const optionsArray = optionsText.split(',').map(s => s.trim()).filter(s => s.length > 0);
    handleUpdate('options', optionsArray);
  };

  return (
    <div className="p-4 bg-white border-l-4 border-indigo-400 rounded-lg shadow-md mb-3 transition hover:shadow-lg">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center text-sm font-semibold text-indigo-600">
          <Icon className="w-5 h-5 mr-2" />
          {field.label || 'New Field'} ({field.type})
        </div>
      </div>
      
      <div className="space-y-3 text-sm">
        {/* Label Input */}
        <label className="block">
          <span className="text-gray-700 font-medium">Field Label</span>
          <input
            type="text"
            value={field.label}
            onChange={(e) => handleUpdate('label', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-2"
          />
        </label>
        
        {/* Name (Slug) - Readonly for reference */}
        <label className="block">
          <span className="text-gray-700 font-medium flex items-center">
            API Name (Slug) <Code className="w-3 h-3 ml-1 text-gray-400"/>
          </span>
          <input
            type="text"
            value={field.name}
            readOnly
            className="mt-1 block w-full bg-gray-50 rounded-md border-gray-300 shadow-sm p-2 text-xs text-gray-500"
          />
        </label>
        
        {/* Required Checkbox */}
        <div className="flex items-center mt-2">
          <input
            id={`required-${field.name}`}
            type="checkbox"
            checked={field.required}
            onChange={(e) => handleUpdate('required', e.target.checked)}
            className="rounded text-indigo-600 focus:ring-indigo-500 border-gray-300"
          />
          <label htmlFor={`required-${field.name}`} className="ml-2 text-gray-700">Required Field</label>
        </div>

        {/* Options for Dropdown */}
        {field.type === 'dropdown' && (
          <label className="block pt-2">
            <span className="text-gray-700 font-medium">Dropdown Options (Comma-separated)</span>
            <textarea
              rows="2"
              value={field.options ? field.options.join(', ') : ''}
              onChange={handleOptionsUpdate}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-2 text-sm"
              placeholder="Option 1, Option 2, Another Option"
            />
          </label>
        )}
      </div>
    </div>
  );
};


/**
 * Admin Designer Component for editing the form schema.
 */
const AdminDesigner = ({ formDefinition, setFormDefinition, saveSchema, isSaving }) => {
  const schema = formDefinition.fields; 

  const setSchema = useCallback((newSchemaOrFn) => {
    setFormDefinition(prev => ({
      ...prev,
      fields: typeof newSchemaOrFn === 'function' ? newSchemaOrFn(prev.fields) : newSchemaOrFn
    }));
  }, [setFormDefinition]);

  const addField = (type) => {
    const newField = {
      id: Date.now(),
      type: type,
      label: `New ${type} Field`,
      name: slugify(`new-${type}-${Date.now()}`),
      required: false,
      ...(type === 'dropdown' && { options: ['Yes', 'No'] }),
    };
    setSchema(prevSchema => [...prevSchema, newField]);
  };

  const removeField = (id) => {
    setSchema(prevSchema => prevSchema.filter(field => field.id !== id));
  };

  const moveField = (index, direction) => {
    setSchema(prevSchema => {
      const newSchema = [...prevSchema];
      const newIndex = index + direction;
      if (newIndex >= 0 && newIndex < newSchema.length) {
        // Swap elements
        [newSchema[index], newSchema[newIndex]] = [newSchema[newIndex], newSchema[index]];
      }
      return newSchema;
    });
  };

  return (
    <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-8">
      {/* Sidebar: Add Field Panel */}
      <div className="lg:col-span-1">
        <div className="sticky top-20 p-6 bg-white rounded-xl shadow-2xl border border-indigo-100">
          <h2 className="text-2xl font-bold text-indigo-800 mb-4 flex items-center">
            <Settings className="w-6 h-6 mr-2" /> 
            Form Builder
          </h2>
          <p className="text-sm text-gray-500 mb-6">Drag and drop fields to reorder, or click to add a new one.</p>

          <div className="flex flex-col space-y-3">
            {Object.entries(fieldIconMap).map(([type, Icon]) => (
              <button
                key={type}
                onClick={() => addField(type)}
                className="flex items-center justify-center p-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-medium transition duration-200 shadow-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add {type.charAt(0).toUpperCase() + type.slice(1)} Field
              </button>
            ))}
          </div>

          <button
            onClick={saveSchema}
            disabled={isSaving}
            className="w-full mt-8 flex items-center justify-center py-3 px-4 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:bg-indigo-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <Loader className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <Save className="w-5 h-5 mr-2" />
            )}
            {isSaving ? 'Saving...' : 'Save Form Schema'}
          </button>
        </div>
      </div>
      
      {/* Main Content: Field List and Settings */}
      <div className="lg:col-span-2">
        <h2 className="text-2xl font-bold text-gray-700 mb-6 flex items-center">
            <Layout className="w-6 h-6 mr-2 text-indigo-600" />
            {formDefinition.name} Fields ({schema.length})
        </h2>
        
        <div className="space-y-4">
          {schema.length === 0 && (
              <div className="p-10 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-500">
                  <p className="font-semibold">No fields defined yet.</p>
                  <p className="text-sm">Use the form builder panel to the left to add your first field.</p>
              </div>
          )}
          
          {schema.map((field, index) => (
            <div key={field.id} className="flex items-start bg-white p-2 rounded-xl shadow-lg border-2 border-transparent hover:border-indigo-500 transition duration-150">
              
              {/* Drag Handle & Reordering Buttons */}
              <div className="flex flex-col items-center p-2 pt-4 space-y-1">
                <GripVertical className="w-5 h-5 text-gray-400 cursor-grab" />
                <button 
                  onClick={() => moveField(index, -1)} 
                  disabled={index === 0} 
                  className="text-gray-500 hover:text-indigo-600 disabled:opacity-20 transition duration-100 text-xs font-mono"
                  aria-label="Move field up"
                >
                  <ChevronDown className="w-4 h-4 rotate-180" />
                </button>
                <button 
                  onClick={() => moveField(index, 1)} 
                  disabled={index === schema.length - 1} 
                  className="text-gray-500 hover:text-indigo-600 disabled:opacity-20 transition duration-100 text-xs font-mono"
                  aria-label="Move field down"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
              
              {/* Field Settings Component */}
              <div className="flex-grow">
                <FieldSettings field={field} index={index} setSchema={setSchema} />
              </div>

              {/* Delete Button */}
              <div className="p-2 pt-4">
                <button
                  onClick={() => removeField(field.id)}
                  className="p-3 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition duration-150"
                  aria-label="Delete field"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


// --- CLIENT COMPONENTS ---

/**
 * Client Submission Form Component for filling out the form.
 */
const ClientSubmissionForm = ({ formDefinition, userId }) => {
  const [formData, setFormData] = useState(() => {
    // Initialize form data from the schema
    const initialData = {};
    (formDefinition.fields || []).forEach(field => {
      // Initialize with null or default values based on type
      initialData[field.name] = field.type === 'checkbox' ? false : '';
    });
    return initialData;
  });
  const [submissionStatus, setSubmissionStatus] = useState(null); // 'idle', 'submitting', 'success', 'error'
  const [notification, setNotification] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmissionStatus('submitting');
    setNotification(null);

    // Basic Client-Side Validation (The Django API handles the definitive validation)
    for (const field of formDefinition.schema) {
      if (field.required && !formData[field.name]) {
        setNotification({ type: 'error', message: `Please fill out the required field: "${field.label}"` });
        setSubmissionStatus('idle');
        return;
      }
    }

    const submissionPayload = {
      form_definition_id: formDefinition.id,
      data: {
        ...formData,
        user_id: userId, // Add user ID to the submitted data
      }
    };

    const url = `${DRF_API_BASE_URL}/submissions/`;

    try {
      await handleApiCall(url, 'POST', submissionPayload);
      setSubmissionStatus('success');
      setNotification({ type: 'success', message: 'Form submitted successfully! Thank you.' });
      
      // Reset form data after successful submission
      setFormData(prev => {
        const resetData = {};
        Object.keys(prev).forEach(key => resetData[key] = '');
        return resetData;
      });

    } catch (error) {
      console.error("Submission Error:", error);
      setSubmissionStatus('error');
      setNotification({ type: 'error', message: `Submission failed: ${error.message || 'Check console for details.'}` });
    }
  };

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const formSchema = formDefinition.schema;

  return (
    <div className="max-w-xl mx-auto p-8 bg-white rounded-xl shadow-2xl border border-indigo-200">
      <h2 className="text-3xl font-extrabold text-indigo-800 mb-2">{formDefinition.name}</h2>
      <p className="text-gray-500 mb-8">Please fill in the required information below. Fields marked with <span className="text-red-500">*</span> are mandatory.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {formSchema.map(field => {
          const Icon = fieldIconMap[field.type] || Book;
          const isSubmitting = submissionStatus === 'submitting';

          let inputElement;

          switch (field.type) {
            case 'text':
            case 'email':
            case 'number':
              inputElement = (
                <input
                  type={field.type === 'number' ? 'text' : field.type} // Use text for number to allow easy string handling before validation
                  id={field.name}
                  name={field.name}
                  value={formData[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  disabled={isSubmitting}
                  className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-3 disabled:bg-gray-50"
                />
              );
              break;
            case 'date':
              inputElement = (
                <input
                  type="date"
                  id={field.name}
                  name={field.name}
                  value={formData[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  disabled={isSubmitting}
                  className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-3 disabled:bg-gray-50"
                />
              );
              break;
            case 'dropdown':
              inputElement = (
                <select
                  id={field.name}
                  name={field.name}
                  value={formData[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  disabled={isSubmitting}
                  className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-3 disabled:bg-gray-50"
                >
                  <option value="" disabled>Select an option</option>
                  {field.options?.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              );
              break;
            case 'checkbox':
              inputElement = (
                <div className="flex items-center mt-2">
                  <input
                    type="checkbox"
                    id={field.name}
                    name={field.name}
                    checked={formData[field.name] || false}
                    onChange={(e) => handleChange(field.name, e.target.checked)}
                    disabled={isSubmitting}
                    className="rounded text-indigo-600 focus:ring-indigo-500 border-gray-300 w-5 h-5"
                  />
                  <label htmlFor={field.name} className="ml-3 text-gray-700 font-medium cursor-pointer">
                    {field.label}
                  </label>
                </div>
              );
              // For checkboxes, the main label is handled inside the input switch
              return (
                  <div key={field.name} className="p-4 bg-indigo-50 rounded-lg">
                      {inputElement}
                  </div>
              )
            case 'file':
                // NOTE: File upload is mocked for the front-end to submit a simple UUID string.
                // A real implementation would require a dedicated file upload endpoint and state management.
                inputElement = (
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-sm text-yellow-800 font-semibold flex items-center">
                            <Terminal className="w-4 h-4 mr-2" />
                            File Upload Mock
                        </p>
                        <p className="text-xs text-yellow-600 mt-1 mb-2">
                            In this demo, we simulate a file upload by generating a UUID reference.
                        </p>
                        <button
                            type="button"
                            onClick={() => handleChange(field.name, crypto.randomUUID())}
                            disabled={isSubmitting}
                            className="text-indigo-600 hover:text-indigo-800 font-medium text-sm disabled:opacity-50"
                        >
                            {formData[field.name] ? 'Replace File (Simulate UUID)' : 'Upload File (Simulate UUID)'}
                        </button>
                        {formData[field.name] && (
                            <p className="text-xs mt-2 text-gray-600 truncate">
                                Ref: <span className="font-mono text-xs">{formData[field.name]}</span>
                            </p>
                        )}
                    </div>
                );
                break;
            default:
              inputElement = <p className="text-red-500">Unknown field type: {field.type}</p>;
          }

          // Render for all types except checkbox
          if (field.type !== 'checkbox') {
            return (
              <div key={field.name} className="relative">
                <label htmlFor={field.name} className="block text-sm font-medium text-gray-700 flex items-center mb-1">
                  <Icon className="w-4 h-4 mr-2 text-indigo-500" />
                  {field.label}
                  {field.required && <span className="ml-1 text-red-500">*</span>}
                </label>
                {inputElement}
              </div>
            );
          }
        })}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center py-3 px-4 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <Loader className="w-5 h-5 mr-2 animate-spin" />
          ) : (
            <Zap className="w-5 h-5 mr-2" />
          )}
          {isSubmitting ? 'Submitting...' : 'Submit Form'}
        </button>
      </form>
      
      {/* Show Submission Details */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <h3 className="text-lg font-semibold text-gray-700 flex items-center mb-2">
            <Database className="w-4 h-4 mr-2" />
            Submitted Data Preview
        </h3>
        <pre className="p-3 bg-gray-50 rounded-lg text-xs overflow-x-auto border text-gray-600">
            {JSON.stringify({...formData, user_id: userId}, null, 2)}
        </pre>
      </div>

      <Notification 
        message={notification?.message} 
        type={notification?.type} 
        onClose={() => setNotification(null)} 
      />
    </div>
  );
};


// --- MAIN APPLICATION COMPONENT ---

export default function App() {
    const [formDefinition, setFormDefinition] = useState({ id: null, name: '', slug: '', schema: [] });
    // CRITICAL FIX 1: Safely define 'formSchema' for rendering. 
    // This resolves the 'Cannot read properties of undefined (reading 'map')' error in the Client View.
    // It checks for 'fields' (from DRF serializer), falling back to 'schema' or an empty array.
    const formSchema = formDefinition?.fields || formDefinition?.schema || [];

    const [viewMode, setViewMode] = useState('ADMIN'); // 'ADMIN' or 'CLIENT'
    const [userId] = useState(MOCK_USER_ID);
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true); // New state
    const [initError, setInitError] = useState(null); // New state for initial load error
    const [notification, setNotification] = useState(null);
    const [formData, setFormData] = useState({});
    const [submissionStatus, setSubmissionStatus] = useState('idle');
    // Initial load and creation of the form definition if it doesn't exist
    const fetchOrCreateFormDefinition = useCallback(async () => {
    setIsLoading(true);
    setInitError(null);
    const formUrl = `${DRF_API_BASE_URL}/forms/${FORM_SLUG}/`;

    try {
        // 1. Try to fetch the existing form by slug
        const data = await handleApiCall(formUrl, 'GET');
        setFormDefinition(data);
        setNotification({ type: 'success', message: `Form loaded successfully: ${data.name}` });

        // =================================================================================
        // FIX 1: INITIAL DATA SETUP (After successful FETCH)
        // Safely initialize formData using the correct 'fields' key.
        // =================================================================================
        const initialData = {};
        // Loop over 'fields' (preferred) or 'schema' (fallback from API)
        (data?.fields || data?.schema || []).forEach(field => {
            initialData[field.name] = field.type === 'checkbox' ? false : '';
        });
        setFormData(initialData);
        // =================================================================================

    } catch (fetchError) {
        // 2. If fetch fails (e.g., 404), attempt to create a default form
        console.warn(`Form '${FORM_SLUG}' not found or initial fetch failed. Attempting to create a default form.`);
        
        // Use your existing error check
        if (!fetchError.message.includes('404')) {
            setInitError(fetchError.message);
            setIsLoading(false);
            return;
        }
        
        const defaultSchema = [
            { id: 1, type: 'text', label: 'Full Legal Name', name: 'full_name', required: true },
            { id: 2, type: 'email', label: 'Contact Email', name: 'contact_email', required: true },
            { id: 3, type: 'number', label: 'Employee ID', name: 'employee_id', required: false },
            { id: 4, type: 'dropdown', label: 'Department', name: 'department', required: true, options: ['Sales', 'Engineering', 'HR', 'Marketing'] },
            { id: 5, type: 'date', label: 'Start Date', name: 'start_date', required: true },
            { id: 6, type: 'file', label: 'Contract (Mock Upload)', name: 'contract_file_id', required: false },
        ];

        const createPayload = {
            name: 'Dynamic Onboarding Form',
            slug: FORM_SLUG,
            schema: defaultSchema,
            is_active: true,
        };

            try {
                const createData = await handleApiCall(`${DRF_API_BASE_URL}/forms/`, 'POST', createPayload);
                setFormDefinition(createData);
                setNotification({ type: 'success', message: 'Default form created successfully in Django.' });

                // =================================================================================
                // FIX 2: INITIAL DATA SETUP (After successful CREATE)
                // Safely initialize formData using the correct 'fields' key from the created data.
                // =================================================================================
                const initialData = {};
                (createData?.fields || createData?.schema || []).forEach(field => {
                    initialData[field.name] = field.type === 'checkbox' ? false : '';
                });
                setFormData(initialData);
                // =================================================================================

            } catch (createError) {
                const errorMessage = createError.message || 'Failed to create form. Is the Django API running?';
                setInitError(errorMessage);
                setNotification({ type: 'error', message: `Critical Error: ${errorMessage}` });
                console.error("Critical Creation Error:", createError);
            }
        } finally {
        setIsLoading(false);
        }
    }, [setFormDefinition, setInitError, setNotification, setIsLoading, setFormData]); // Added setFormData to dependencies

    useEffect(() => {
        fetchOrCreateFormDefinition();
    }, [fetchOrCreateFormDefinition]);


    // Debounced save function for the Admin Designer
    const saveSchema = useMemo(() => {
        return debounce(async () => {
            if (!formDefinition.id || isSaving) return;

            setIsSaving(true);
            const url = `${DRF_API_BASE_URL}/forms/${formDefinition.slug}/`;
            
            // Only send the name and the updated schema
            const updatePayload = {
                name: formDefinition.name,
                schema: formDefinition.schema,
            };

            try {
                await handleApiCall(url, 'PATCH', updatePayload);
                setNotification({ type: 'success', message: 'Form Schema saved to Django successfully!' });
            } catch (error) {
                setNotification({ type: 'error', message: `Failed to save form: ${error.message}` });
            } finally {
                setIsSaving(false);
            }
        }, 1000);
    }, [formDefinition, isSaving]);


    return (
        <div className="min-h-screen bg-gray-100 font-[Inter]">
            <header className="fixed top-0 left-0 right-0 z-10 bg-white border-b shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
                    <div className="flex items-center">
                        <GitBranch className="w-6 h-6 text-indigo-600 mr-3" />
                        <h1 className="text-xl font-bold text-gray-900">
                            Dynamic DRF Forms
                        </h1>
                        <span className="ml-4 px-3 py-1 text-xs font-medium text-white bg-indigo-500 rounded-full">{viewMode}</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <button 
                            onClick={() => setViewMode(viewMode === 'ADMIN' ? 'CLIENT' : 'ADMIN')}
                            className="flex items-center px-4 py-2 bg-indigo-500 text-white text-sm font-medium rounded-lg hover:bg-indigo-600 transition duration-150 shadow-md"
                        >
                            <Eye className="w-4 h-4 mr-2" />
                            {viewMode === 'CLIENT' ? 'Admin View' : 'Client View'}
                        </button>
                    </div>
                </div>
            </header>

            <main className="pt-20 p-4">
                {isLoading ? (
                    <div className="max-w-4xl mx-auto p-10 bg-white rounded-xl shadow-lg mt-8 text-center text-indigo-600">
                        <Loader className="w-8 h-8 mx-auto mb-4 animate-spin" />
                        <p className="font-bold">Loading Form Definition...</p>
                        <p className="text-sm text-gray-500">Attempting to fetch or create the dynamic form structure.</p>
                    </div>
                ) : (
                    formDefinition.id ? (
                        viewMode === 'CLIENT' ? (
                            <ClientForm 
                                formDefinition={formDefinition} 
                                formSchema={formSchema} // <-- CRITICAL FIX: Pass the defined variable here
                                formData={formData}
                                setFormData={setFormData}
                                setNotification={setNotification}
                                setIsLoading={setIsLoading}
                                setSubmissionStatus={setSubmissionStatus} 
                            />
                        ) : (
                            <AdminDesigner 
                                formDefinition={formDefinition} 
                                setFormDefinition={setFormDefinition} 
                                saveSchema={saveSchema}
                                isSaving={isSaving}
                            />
                        )
                    ) : (
                        <div className="max-w-4xl mx-auto p-10 bg-white rounded-xl shadow-lg mt-8 text-center text-red-500">
                            <AlertTriangle className="w-8 h-8 mx-auto mb-4" />
                            <p className="font-bold">Initialization Error</p>
                            <p className="text-sm">Cannot load form definition from DRF API.</p>
                            <p className="text-xs text-gray-700 mt-2">
                                **Details:** {initError || "Unknown error. Check console."}
                            </p>
                            <p className="text-xs text-gray-500 mt-4">
                                **Troubleshoot:** 1. Ensure Django server is running on **port 8001**.
                                2. Check the **Django terminal** for Python tracebacks.
                                3. Check the **Browser Console (Network tab)** for CORS errors.
                            </p>
                        </div>
                    )
                )}
            </main>
            
            <Notification 
                message={notification?.message} 
                type={notification?.type} 
                onClose={() => setNotification(null)} 
            />
        </div>
    );
}
