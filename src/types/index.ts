export interface CarouselItemData {
  index: number;
  location: string;
  video_url: string;
  mimetype: string;
  caption: string;
  thumbnail: string;
}

export interface CarouselResponse {
  section_title: string;
  items: CarouselItemData[];
}
