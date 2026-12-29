

const HttpError = require("../models/http-error");
const Product = require("../models/product");

/*

const getDownloadByFile = async (req, res, next) => {
  const file = req.query.file;
  const fileReference = req.query.file.split("/").pop().split(".")[0];
  // console.log(file)
  // console.log(fileReference)
  let productFilesData;

  try {
    productFilesData = await Product.findOne({ [fileReference]: file });
  } catch (err) {
    const error = new HttpError(
      "Something went wrong, could not find a the file.",
      500
    );
    return next(error);
  }
  
  // console.log(productFilesData)

  if (!productFilesData) {
    const error = new HttpError("Could not find the file on server.", 404);
    return next(error);
  }
  // res.download(productFilesData[fileReference]);
  // console.log(`${productFilesData[fileReference]}`);
  res.redirect(`${productFilesData[fileReference]}`);
};

exports.getDownloadByFile = getDownloadByFile; 


*/



// Source - https://stackoverflow.com/a/69360956
// Posted by RickN, modified by community. See post 'Timeline' for change history
// Retrieved 2026-12-28, License - CC BY-SA 4.0

const express = require('express');
const https = require('https');

const app = express();
// const url = 'https://full-url-to-your/remote-file.pdf';
const headerAllowList = [
  'content-type', 'content-length', 'last-modified', 'etag'
];

const getDownloadByFile =  async (req, res, next) => {

  const file = req.query.file;
  const fileReference = req.query.file.split("/").pop().split(".")[0];
  // console.log(file)
  // console.log(fileReference)
  let productFilesData;

  try {
    productFilesData = await Product.findOne({ [fileReference]: file });
  } catch (err) {
    const error = new HttpError(
      "Something went wrong, could not find a the file.",
      500
    );
    return next(error);
  }
  
  // console.log(productFilesData)


const url = `${productFilesData[fileReference]}`

  // Create a HTTPS request
  const externalRequest = https.request(url, {
    headers: {
      // You can add headers like authorization or user agent strings here.
      // Accept: '*/*',
      // 'User-Agent': '',
    },
  }, (externalResponse) => {
    // This callback won't start until `.end()` is called.
    
    // To make life easier on ourselves, we can copy some of the headers
    // that the server sent your Node app and pass them along to the user.
    headerAllowList
    .filter(header => header in externalResponse.headers)
    .forEach(header => res.set(header, externalResponse.headers[header]));
    
    // If we didn't have content-type in the above headerAllowList, 
    // you could manually tell browser to expect a PDF file.
    // res.set('Content-Type', 'application/pdf');
    
    // Suggest a filename
    res.attachment('some-file.pdf');
    
    // Start piping the ReadableStream to Express' res.
    externalResponse.pipe(res);
  });
  
  externalRequest.on('error', (err) => {
    next(err);
  });
  
  // Start executing the HTTPS request
  externalRequest.end();
}


exports.getDownloadByFile = getDownloadByFile; 