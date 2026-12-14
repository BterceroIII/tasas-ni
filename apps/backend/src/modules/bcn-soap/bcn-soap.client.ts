import { Injectable } from '@nestjs/common';
import { BcnHttpClient } from 'src/commons/http/bcn-http.client';

const URL = 'https://servicios.bcn.gob.ni/Tc_Servicio/ServicioTC.asmx';
const NAMESPACE = 'http://servicios.bcn.gob.ni/';

export interface SoapDocument {
  url: string;
  contentType: string;
  content: Buffer;
}

@Injectable()
export class BcnSoapClient {
  constructor(private readonly http: BcnHttpClient) {}

  /**
   * Official rate of every day of a month. RecuperaTC_Dia is not used: it
   * answers 0 when there is no data, and 0 looks like a valid rate.
   */
  async fetchMonth(year: number, month: number): Promise<SoapDocument> {
    const response = await this.http.send(URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        SOAPAction: `"${NAMESPACE}RecuperaTC_Mes"`,
      },
      body:
        '<?xml version="1.0" encoding="utf-8"?>' +
        '<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">' +
        `<soap:Body><RecuperaTC_Mes xmlns="${NAMESPACE}">` +
        `<Ano>${year}</Ano><Mes>${month}</Mes>` +
        '</RecuperaTC_Mes></soap:Body></soap:Envelope>',
    });
    if (response.status !== 200) {
      throw new Error(`The SOAP service answered ${response.status}`);
    }
    return {
      url: URL,
      contentType: response.contentType,
      content: response.content,
    };
  }
}
