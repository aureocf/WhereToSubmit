import axios from "axios";

// ORCID endpoints
const ORCID_BASE_URL = process.env.ORCID_BASE_URL || "https://sandbox.orcid.org";
const ORCID_API_URL = process.env.ORCID_API_URL || "https://pub.sandbox.orcid.org/v3.0";

/**
 * Generate ORCID authorization URL
 */
export function getORCIDAuthorizationUrl(redirectUri: string, state: string): string {
  const clientId = process.env.ORCID_CLIENT_ID;
  
  if (!clientId) {
    throw new Error("ORCID_CLIENT_ID not configured");
  }

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    scope: "/authenticate /read-limited",
    redirect_uri: redirectUri,
    state,
  });

  return `${ORCID_BASE_URL}/oauth/authorize?${params.toString()}`;
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeORCIDCode(code: string, redirectUri: string) {
  const clientId = process.env.ORCID_CLIENT_ID;
  const clientSecret = process.env.ORCID_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("ORCID credentials not configured");
  }

  try {
    const response = await axios.post(
      `${ORCID_BASE_URL}/oauth/token`,
      new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
      }
    );

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresIn: response.data.expires_in,
      orcidId: response.data.orcid,
      name: response.data.name,
      scope: response.data.scope,
    };
  } catch (error: any) {
    console.error("[ORCID] Token exchange failed:", error.response?.data || error.message);
    throw new Error("Failed to exchange ORCID authorization code");
  }
}

/**
 * Get ORCID profile data
 */
export async function getORCIDProfile(orcidId: string, accessToken: string) {
  try {
    const response = await axios.get(`${ORCID_API_URL}/${orcidId}/person`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    const person = response.data;
    
    // Extract relevant information
    const name = person.name?.["given-names"]?.value || "";
    const familyName = person.name?.["family-name"]?.value || "";
    const fullName = `${name} ${familyName}`.trim();
    
    const biography = person.biography?.content || "";
    
    const keywords = person.keywords?.keyword?.map((k: any) => k.content) || [];
    
    const emails = person.emails?.email?.map((e: any) => e.email) || [];
    
    const affiliations: any[] = [];
    
    // Get employment affiliations
    if (person["employments"]?.["affiliation-group"]) {
      person["employments"]["affiliation-group"].forEach((group: any) => {
        const summary = group.summaries?.[0]?.["employment-summary"];
        if (summary) {
          affiliations.push({
            type: "employment",
            organization: summary.organization?.name || "",
            role: summary["role-title"] || "",
            startDate: summary["start-date"],
            endDate: summary["end-date"],
          });
        }
      });
    }
    
    // Get education affiliations
    if (person["educations"]?.["affiliation-group"]) {
      person["educations"]["affiliation-group"].forEach((group: any) => {
        const summary = group.summaries?.[0]?.["education-summary"];
        if (summary) {
          affiliations.push({
            type: "education",
            organization: summary.organization?.name || "",
            role: summary["role-title"] || "",
            startDate: summary["start-date"],
            endDate: summary["end-date"],
          });
        }
      });
    }

    return {
      orcidId,
      fullName,
      biography,
      keywords,
      emails,
      affiliations,
    };
  } catch (error: any) {
    console.error("[ORCID] Profile fetch failed:", error.response?.data || error.message);
    throw new Error("Failed to fetch ORCID profile");
  }
}

/**
 * Refresh ORCID access token
 */
export async function refreshORCIDToken(refreshToken: string) {
  const clientId = process.env.ORCID_CLIENT_ID;
  const clientSecret = process.env.ORCID_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("ORCID credentials not configured");
  }

  try {
    const response = await axios.post(
      `${ORCID_BASE_URL}/oauth/token`,
      new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
      }
    );

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresIn: response.data.expires_in,
    };
  } catch (error: any) {
    console.error("[ORCID] Token refresh failed:", error.response?.data || error.message);
    throw new Error("Failed to refresh ORCID token");
  }
}
