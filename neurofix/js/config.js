// Backend integration points. Every API-ready call in app.js goes through NF_API.
window.NF_CONFIG={API_BASE:'',DEMO:true};
window.NF_API={ // TODO(backend): replace each stub with fetch(`${NF_CONFIG.API_BASE}/...`)
 login:async(role,email,pw)=>({ok:true}),            // POST /auth/login
 register:async(d)=>({ok:true}),                      // POST /auth/register
 resetPassword:async(email)=>({ok:true}),             // POST /auth/forgot
 saveMedications:async(list)=>list,                   // PUT /patients/:id/medications
 saveRoutine:async(list)=>list,                       // PUT /patients/:id/routine
 shareLocation:async(pos)=>null,                      // POST /patients/:id/location (patient device -> server)
 sendEmergencyAlert:async(a)=>null,                // POST /alerts -> push/SMS/call to caregiver
 chat:async(msg)=>null                                // POST /chat (future AI model)
};
