


const sampleListings = [];

const imageUrls = [
"https://images.unsplash.com/photo-1505691938895-1758d7feb511",
"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
"https://images.unsplash.com/photo-1507089947368-19c1da9775ae",
"https://images.unsplash.com/photo-1494526585095-c41746248156",
"https://images.unsplash.com/photo-1470770841072-f978cf4d019e",
"https://images.unsplash.com/photo-1484154218962-a197022b5858",
"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688",
"https://images.unsplash.com/photo-1493809842364-78817add7ffb",
"https://images.unsplash.com/photo-1512917774080-9991f1c4c750",
"https://images.unsplash.com/photo-1449844908441-8829872d2607"
];

const locations = [
{location:"Malibu", country:"United States", coordinates:[-118.7798,34.0259]},
{location:"New York", country:"United States", coordinates:[-74.0060,40.7128]},
{location:"Aspen", country:"United States", coordinates:[-106.8370,39.1911]},
{location:"Paris", country:"France", coordinates:[2.3522,48.8566]},
{location:"Santorini", country:"Greece", coordinates:[25.4615,36.3932]},
{location:"Dubai", country:"UAE", coordinates:[55.2708,25.2048]},
{location:"Kyoto", country:"Japan", coordinates:[135.7681,35.0116]},
{location:"Bora Bora", country:"French Polynesia", coordinates:[-151.7415,-16.5004]},
{location:"Tuscany", country:"Italy", coordinates:[11.2558,43.7696]},
{location:"Zermatt", country:"Switzerland", coordinates:[7.7491,46.0207]},
{location:"Sydney", country:"Australia", coordinates:[151.2093,-33.8688]},
{location:"Phuket", country:"Thailand", coordinates:[98.3381,7.8804]},
{location:"Bali", country:"Indonesia", coordinates:[115.1889,-8.4095]},
{location:"London", country:"United Kingdom", coordinates:[-0.1276,51.5074]},
{location:"Toronto", country:"Canada", coordinates:[-79.3832,43.6532]},
{location:"Barcelona", country:"Spain", coordinates:[2.1734,41.3851]},
{location:"Amsterdam", country:"Netherlands", coordinates:[4.9041,52.3676]},
{location:"Vienna", country:"Austria", coordinates:[16.3738,48.2082]},
{location:"Cape Town", country:"South Africa", coordinates:[18.4241,-33.9249]},
{location:"Reykjavik", country:"Iceland", coordinates:[-21.8174,64.1265]}
];

const categories = [
"Trending",
"Rooms",
"Iconic Cities",
"Mountains",
"Castles",
"Amazing Pools",
"Camping",
"Farms",
"Arctic"
];


for(let i=0;i<50;i++){

let img = imageUrls[i % imageUrls.length];
let place = locations[i % locations.length];
let category = categories[i % categories.length];

sampleListings.push({

title: "Luxury Stay " + (i+1),

description:
"A beautiful stay located in " + place.location +
". Perfect for travelers looking for comfort, relaxation, and amazing views.",

image:{
url: img + "?auto=format&fit=crop&w=800&q=60",
filename:"listingimage"
},

price: Math.floor(Math.random()*4000)+800,

location: place.location,

country: place.country,

category: category,

geometry:{
type:"Point",
coordinates: place.coordinates
}

});

}

module.exports = { data: sampleListings };
