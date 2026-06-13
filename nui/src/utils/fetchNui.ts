/**
 * Simple wrapper around fetch API tailored for FiveM NUI callbacks.
 * @param eventName - The endpoint eventname to trigger
 * @param data - The data you wish to send
 */
export async function fetchNui<T = any>(eventName: string, data?: any): Promise<T> {
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(data),
  };

  const resourceName = (window as any).GetParentResourceName ? (window as any).GetParentResourceName() : 'wxn-minigames';

  try {
    const resp = await fetch(`https://${resourceName}/${eventName}`, options);
    const respFormatted = await resp.json();
    return respFormatted;
  } catch (error) {
    console.error(`Error fetching NUI callback ${eventName}:`, error);
    // return undefined to avoid crash
    return undefined as any;
  }
}
