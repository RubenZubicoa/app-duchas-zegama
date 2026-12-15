import type { Incident } from '../domain/incident'
import type { ActivityPort, IncidentPort } from '../domain/ports'
import { track } from './track'

export function loadIncidents(incidents: IncidentPort, activity: ActivityPort): Promise<Incident[]> {
  return track(activity, () => incidents.list())
}

export function sendIncident(
  text: string,
  incidents: IncidentPort,
  activity: ActivityPort,
): Promise<Incident> {
  return track(activity, () => incidents.report(text))
}
