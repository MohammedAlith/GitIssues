import express from "express";
import cors from 'cors';
import { config as configDotenv } from "dotenv";
import { Octokit } from "octokit";

configDotenv();

const app=express();
app.use(cors({
  origin: ["http://localhost:3000", "https://git-issues-frontend.vercel.app"],
  methods: ["GET", "POST","PUT","PATCH"]
}));
app.use(express.json());

const owner=process.env.owner;
const repo=process.env.repo;

const headers={
    'X-GitHub-Api-Version': '2022-11-28'
  }


const octokit = new Octokit({
  auth: process.env.token
})

app.post('/createIssue', async(req,res)=>{
  const {title, body}= req.body;
try{
    const response=await octokit.request(`POST /repos/${owner}/${repo}/issues`, {
  owner,
  repo,
  title,
  body,
  headers
  
  
})
res.json({ success: true, issue: response.data });
 

}
catch(err){
 console.error(err);
    res.status(500).json({ success: false, message: "Failed to create Iasues", error: err.message });
  
}
})

app.get("/getIssues", async (req, res) => {
  try {
   
    const state = (req.query.state ) || "all";

    const response = await octokit.request(`GET /repos/${owner}/${repo}/issues`, {
      owner,
      repo,
      headers,
      state,       
      per_page: 100 
    });

   
    const issuesList = response.data
      .filter(issue => !issue.pull_request)
      .map(issue => ({
        number: issue.number,
        title: issue.title,
        body: issue.body,
        state: issue.state,
        url: issue.html_url
      }));

    res.json({ success: true, issues: issuesList });
  } catch (err) {
    console.error("Error fetching issues:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});




app.put("/updateIssue/:issue_number", async(req, res)=>{
  const {title,body}=req.body;
    const issue_number = parseInt(req.params.issue_number, 10);
  try {
    const response = await octokit.request(`PATCH /repos/${owner}/${repo}/issues/${issue_number}`, {
      title,
      body,
      owner,
      repo,
      issue_number,
      headers
    });
    res.json({ success: true, issues: response.data });
  } catch (err) {
    console.error("Error fetching issues:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.patch("/closeIssue/:issue_number", async(req,res)=>{
   const {state}=req.body;
    const issue_number = parseInt(req.params.issue_number, 10);
  try {
    const response = await octokit.request(`PATCH /repos/${owner}/${repo}/issues/${issue_number}`, {
     
      owner,
      repo,
      issue_number,
      headers,
      state

    });
    res.json({ success: true, issues: response.data });
  } catch (err) {
    console.error("Error fetching issues:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
})

app.listen(8000,()=>{
    console.log("http://localhost:8000");
})
